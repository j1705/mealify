import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import TagsPage from "../../src/pages/tags/TagsPage";
import { deleteTag, listTags, updateTag } from "../../src/services/tagService";
import type { Tag } from "../../src/types/Tag";
import { renderWithProviders } from "../renderWithProviders";
import { preWorkoutTag, visibleTags } from "../tagFixtures";

vi.mock("../../src/services/tagService");

const systemTags = visibleTags.filter((tag) => tag.system);
const supperLightTag: Tag = { id: 11, name: "Ceia leve", system: false, position: null };

function renderTagsPage() {
  renderWithProviders(<TagsPage />, { route: "/meal-types" });
}

async function customTagsSection() {
  return within(await screen.findByRole("region", { name: "Seus tipos" }));
}

describe("TagsPage", () => {
  beforeEach(() => {
    vi.mocked(listTags).mockResolvedValue([...visibleTags, supperLightTag]);
  });

  test("lists the user's own tags, each one with rename and delete", async () => {
    renderTagsPage();

    const custom = await customTagsSection();
    expect(custom.getByText("Pré-treino")).toBeInTheDocument();
    expect(custom.getByText("Ceia leve")).toBeInTheDocument();
    expect(custom.getByRole("button", { name: "Renomear Pré-treino" })).toBeInTheDocument();
    expect(custom.getByRole("button", { name: "Excluir Pré-treino" })).toBeInTheDocument();
  });

  test("shows the system tags for reading only", async () => {
    renderTagsPage();

    const system = within(await screen.findByRole("region", { name: "Tipos do sistema" }));
    expect(system.getAllByRole("listitem").map((item) => item.textContent)).toEqual(
      systemTags.map((tag) => tag.name),
    );
    expect(system.queryByRole("button")).not.toBeInTheDocument();
  });

  test("tells how to create a tag when the user has none", async () => {
    vi.mocked(listTags).mockResolvedValue(systemTags);

    renderTagsPage();

    const custom = await customTagsSection();
    expect(custom.getByText("Nenhum tipo personalizado")).toBeInTheDocument();
    expect(custom.queryByRole("button", { name: /Excluir/ })).not.toBeInTheDocument();
  });

  test("renames a tag inline and shows the new name", async () => {
    vi.mocked(updateTag).mockResolvedValue({ ...preWorkoutTag, name: "Pós-treino" });
    renderTagsPage();
    const custom = await customTagsSection();

    fireEvent.click(custom.getByRole("button", { name: "Renomear Pré-treino" }));
    const field = custom.getByRole("textbox", { name: "Novo nome de Pré-treino" });
    expect(field).toHaveValue("Pré-treino");
    vi.mocked(listTags).mockResolvedValue([
      ...systemTags,
      { ...preWorkoutTag, name: "Pós-treino" },
      supperLightTag,
    ]);
    fireEvent.change(field, { target: { value: "Pós-treino" } });
    fireEvent.keyDown(field, { key: "Enter" });

    expect(await custom.findByText("Pós-treino")).toBeInTheDocument();
    expect(updateTag).toHaveBeenCalledWith(preWorkoutTag.id, "Pós-treino");
    expect(custom.queryByRole("textbox")).not.toBeInTheDocument();
  });

  test("keeps the field open with the reason when the new name is refused", async () => {
    vi.mocked(updateTag).mockRejectedValue(new Error("Já existe um tipo com esse nome."));
    renderTagsPage();
    const custom = await customTagsSection();

    fireEvent.click(custom.getByRole("button", { name: "Renomear Pré-treino" }));
    const field = custom.getByRole("textbox", { name: "Novo nome de Pré-treino" });
    fireEvent.change(field, { target: { value: "Almoço" } });
    fireEvent.click(custom.getByRole("button", { name: "Salvar" }));

    expect(await custom.findByRole("alert")).toHaveTextContent("Já existe um tipo com esse nome.");
    expect(field).toBeInTheDocument();
  });

  test("deletes a tag after confirming", async () => {
    vi.mocked(deleteTag).mockResolvedValue();
    renderTagsPage();
    const custom = await customTagsSection();

    fireEvent.click(custom.getByRole("button", { name: "Excluir Pré-treino" }));
    const dialog = screen.getByRole("alertdialog", { name: 'Excluir "Pré-treino"?' });
    vi.mocked(listTags).mockResolvedValue([...systemTags, supperLightTag]);
    fireEvent.click(within(dialog).getByRole("button", { name: "Excluir" }));

    expect(await screen.findByText("Tipo excluído com sucesso.")).toBeInTheDocument();
    expect(deleteTag).toHaveBeenCalledWith(preWorkoutTag.id);
    await waitFor(() => expect(custom.queryByText("Pré-treino")).not.toBeInTheDocument());
  });

  test("explains why a tag in use cannot be deleted, keeping it", async () => {
    vi.mocked(deleteTag).mockRejectedValue(
      new Error("Esse tipo é usado por refeições e não pode ser excluído."),
    );
    renderTagsPage();
    const custom = await customTagsSection();

    fireEvent.click(custom.getByRole("button", { name: "Excluir Pré-treino" }));
    fireEvent.click(
      within(screen.getByRole("alertdialog")).getByRole("button", { name: "Excluir" }),
    );

    expect(
      await screen.findByText("Esse tipo é usado por refeições e não pode ser excluído."),
    ).toBeInTheDocument();
    expect(custom.getByText("Pré-treino")).toBeInTheDocument();
  });

  test("offers to try again when the tags cannot be loaded", async () => {
    vi.mocked(listTags)
      .mockRejectedValueOnce(new Error("Não foi possível carregar os tipos de refeição"))
      .mockResolvedValue(visibleTags);
    renderTagsPage();

    fireEvent.click(await screen.findByRole("button", { name: "Tentar novamente" }));

    expect(await customTagsSection()).toBeDefined();
    expect(listTags).toHaveBeenCalledTimes(2);
  });
});
