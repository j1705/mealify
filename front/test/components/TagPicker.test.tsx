import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import TagPicker from "../../src/components/meals/TagPicker";
import { lunchTag, visibleTags } from "../tagFixtures";

describe("TagPicker", () => {
  test("shows every tag as an option of a single choice", () => {
    render(<TagPicker id="tag" label="Tipo" tags={visibleTags} value={null} onChange={vi.fn()} />);

    const group = screen.getByRole("radiogroup", { name: "Tipo" });
    expect(group).toHaveAttribute("id", "tag");
    expect(screen.getAllByRole("radio").map((radio) => radio.textContent)).toEqual(
      visibleTags.map((tag) => tag.name),
    );
  });

  test("marks the chosen tag", () => {
    render(
      <TagPicker id="tag" label="Tipo" tags={visibleTags} value={lunchTag.id} onChange={vi.fn()} />,
    );

    expect(screen.getByRole("radio", { name: "Almoço" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "Jantar" })).toHaveAttribute("aria-checked", "false");
  });

  test("picks a tag when it is clicked", () => {
    const onChange = vi.fn();
    render(<TagPicker id="tag" label="Tipo" tags={visibleTags} value={null} onChange={onChange} />);

    fireEvent.click(screen.getByRole("radio", { name: "Jantar" }));

    expect(onChange).toHaveBeenCalledWith(5);
  });

  test("flags the group when invalid", () => {
    render(
      <TagPicker
        id="tag"
        label="Tipo"
        tags={visibleTags}
        value={null}
        onChange={vi.fn()}
        invalid
      />,
    );

    expect(screen.getByRole("radiogroup")).toHaveAttribute("aria-invalid", "true");
  });
});

describe("TagPicker creating a tag", () => {
  function renderCreating(onCreate = vi.fn().mockResolvedValue(undefined)) {
    render(
      <TagPicker
        id="tag"
        label="Tipo"
        tags={visibleTags}
        value={null}
        onChange={vi.fn()}
        onCreate={onCreate}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Novo tipo" }));
    return { onCreate, input: screen.getByRole("textbox", { name: "Nome do novo tipo" }) };
  }

  test("hides the option when the form cannot create tags", () => {
    render(<TagPicker id="tag" label="Tipo" tags={visibleTags} value={null} onChange={vi.fn()} />);

    expect(screen.queryByRole("button", { name: "Novo tipo" })).not.toBeInTheDocument();
  });

  test("creates the typed tag with Enter and closes the field", async () => {
    const { onCreate, input } = renderCreating();

    fireEvent.change(input, { target: { value: "Pós-treino" } });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(onCreate).toHaveBeenCalledWith("Pós-treino");
    await waitFor(() =>
      expect(screen.queryByRole("textbox", { name: "Nome do novo tipo" })).not.toBeInTheDocument(),
    );
  });

  test("creates the typed tag with the button", () => {
    const { onCreate, input } = renderCreating();

    fireEvent.change(input, { target: { value: "Pós-treino" } });
    fireEvent.click(screen.getByRole("button", { name: "Criar" }));

    expect(onCreate).toHaveBeenCalledWith("Pós-treino");
  });

  test("refuses an invalid name without asking to create it", () => {
    const { onCreate, input } = renderCreating();

    fireEvent.change(input, { target: { value: "A" } });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(screen.getByText("O tipo deve ter pelo menos 2 caracteres.")).toBeInTheDocument();
    expect(onCreate).not.toHaveBeenCalled();
  });

  test("shows why the tag could not be created and keeps the field", async () => {
    const { input } = renderCreating(
      vi.fn().mockRejectedValue(new Error("Já existe um tipo com esse nome.")),
    );

    fireEvent.change(input, { target: { value: "almoço" } });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(await screen.findByText("Já existe um tipo com esse nome.")).toBeInTheDocument();
    expect(input).toHaveValue("almoço");
  });

  test("gives up with Escape or Cancelar", () => {
    const { input } = renderCreating();

    fireEvent.keyDown(input, { key: "Escape" });
    expect(screen.queryByRole("textbox", { name: "Nome do novo tipo" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Novo tipo" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(screen.queryByRole("textbox", { name: "Nome do novo tipo" })).not.toBeInTheDocument();
  });
});
