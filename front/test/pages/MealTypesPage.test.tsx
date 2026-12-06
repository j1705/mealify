import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import MealTypesPage from "../../src/pages/mealTypes/MealTypesPage";
import { deleteMealType, listMealTypes, updateMealType } from "../../src/services/mealTypeService";
import type { MealType } from "../../src/types/MealType";
import { renderWithProviders } from "../renderWithProviders";
import { preWorkoutMealType, visibleMealTypes } from "../mealTypeFixtures";

vi.mock("../../src/services/mealTypeService");

const systemMealTypes = visibleMealTypes.filter((mealType) => mealType.system);
const supperLightMealType: MealType = { id: 11, name: "Ceia leve", system: false, position: null };

function renderMealTypesPage() {
  renderWithProviders(<MealTypesPage />, { route: "/meal-types" });
}

async function customMealTypesSection() {
  return within(await screen.findByRole("region", { name: "Seus tipos" }));
}

describe("MealTypesPage", () => {
  beforeEach(() => {
    vi.mocked(listMealTypes).mockResolvedValue([...visibleMealTypes, supperLightMealType]);
  });

  test("lists the user's own meal types, each one with rename and delete", async () => {
    renderMealTypesPage();

    const custom = await customMealTypesSection();
    expect(custom.getByText("Pré-treino")).toBeInTheDocument();
    expect(custom.getByText("Ceia leve")).toBeInTheDocument();
    expect(custom.getByRole("button", { name: "Renomear Pré-treino" })).toBeInTheDocument();
    expect(custom.getByRole("button", { name: "Excluir Pré-treino" })).toBeInTheDocument();
  });

  test("shows the system meal types for reading only", async () => {
    renderMealTypesPage();

    const system = within(await screen.findByRole("region", { name: "Tipos do sistema" }));
    expect(system.getAllByRole("listitem").map((item) => item.textContent)).toEqual(
      systemMealTypes.map((mealType) => mealType.name),
    );
    expect(system.queryByRole("button")).not.toBeInTheDocument();
  });

  test("tells how to create a meal type when the user has none", async () => {
    vi.mocked(listMealTypes).mockResolvedValue(systemMealTypes);

    renderMealTypesPage();

    const custom = await customMealTypesSection();
    expect(custom.getByText("Nenhum tipo personalizado")).toBeInTheDocument();
    expect(custom.queryByRole("button", { name: /Excluir/ })).not.toBeInTheDocument();
  });

  test("renames a meal type inline and shows the new name", async () => {
    vi.mocked(updateMealType).mockResolvedValue({ ...preWorkoutMealType, name: "Pós-treino" });
    renderMealTypesPage();
    const custom = await customMealTypesSection();

    fireEvent.click(custom.getByRole("button", { name: "Renomear Pré-treino" }));
    const field = custom.getByRole("textbox", { name: "Novo nome de Pré-treino" });
    expect(field).toHaveValue("Pré-treino");
    vi.mocked(listMealTypes).mockResolvedValue([
      ...systemMealTypes,
      { ...preWorkoutMealType, name: "Pós-treino" },
      supperLightMealType,
    ]);
    fireEvent.change(field, { target: { value: "Pós-treino" } });
    fireEvent.keyDown(field, { key: "Enter" });

    expect(await custom.findByText("Pós-treino")).toBeInTheDocument();
    expect(updateMealType).toHaveBeenCalledWith(preWorkoutMealType.id, "Pós-treino");
    expect(custom.queryByRole("textbox")).not.toBeInTheDocument();
  });

  test("keeps the field open with the reason when the new name is refused", async () => {
    vi.mocked(updateMealType).mockRejectedValue(new Error("Já existe um tipo com esse nome."));
    renderMealTypesPage();
    const custom = await customMealTypesSection();

    fireEvent.click(custom.getByRole("button", { name: "Renomear Pré-treino" }));
    const field = custom.getByRole("textbox", { name: "Novo nome de Pré-treino" });
    fireEvent.change(field, { target: { value: "Almoço" } });
    fireEvent.click(custom.getByRole("button", { name: "Salvar" }));

    expect(await custom.findByRole("alert")).toHaveTextContent("Já existe um tipo com esse nome.");
    expect(field).toBeInTheDocument();
  });

  test("deletes a meal type after confirming", async () => {
    vi.mocked(deleteMealType).mockResolvedValue();
    renderMealTypesPage();
    const custom = await customMealTypesSection();

    fireEvent.click(custom.getByRole("button", { name: "Excluir Pré-treino" }));
    const dialog = screen.getByRole("alertdialog", { name: 'Excluir "Pré-treino"?' });
    vi.mocked(listMealTypes).mockResolvedValue([...systemMealTypes, supperLightMealType]);
    fireEvent.click(within(dialog).getByRole("button", { name: "Excluir" }));

    expect(await screen.findByText("Tipo excluído com sucesso.")).toBeInTheDocument();
    expect(deleteMealType).toHaveBeenCalledWith(preWorkoutMealType.id);
    await waitFor(() => expect(custom.queryByText("Pré-treino")).not.toBeInTheDocument());
  });

  test("explains why a meal type in use cannot be deleted, keeping it", async () => {
    vi.mocked(deleteMealType).mockRejectedValue(
      new Error("Esse tipo é usado por refeições e não pode ser excluído."),
    );
    renderMealTypesPage();
    const custom = await customMealTypesSection();

    fireEvent.click(custom.getByRole("button", { name: "Excluir Pré-treino" }));
    fireEvent.click(
      within(screen.getByRole("alertdialog")).getByRole("button", { name: "Excluir" }),
    );

    expect(
      await screen.findByText("Esse tipo é usado por refeições e não pode ser excluído."),
    ).toBeInTheDocument();
    expect(custom.getByText("Pré-treino")).toBeInTheDocument();
  });

  test("offers to try again when the meal types cannot be loaded", async () => {
    vi.mocked(listMealTypes)
      .mockRejectedValueOnce(new Error("Não foi possível carregar os tipos de refeição"))
      .mockResolvedValue(visibleMealTypes);
    renderMealTypesPage();

    fireEvent.click(await screen.findByRole("button", { name: "Tentar novamente" }));

    expect(await customMealTypesSection()).toBeDefined();
    expect(listMealTypes).toHaveBeenCalledTimes(2);
  });
});
