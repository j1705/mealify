import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import MealItemsEditor from "../../src/components/meals/MealItemsEditor";
import { listItems } from "../../src/services/itemService";
import type { Item } from "../../src/types/Item";

vi.mock("../../src/services/itemService");

const rice: Item = {
  id: 3,
  name: "Rice",
  unit: "g",
  calories: 128,
  macronutrients: { protein: 2.5, carbohydrate: 28.1, fat: 0.2 },
  fiber: 1.6,
};

function renderEditor() {
  render(
    <MealItemsEditor
      itemsById={new Map([[rice.id, rice]])}
      missingIds={new Set()}
      onItemPicked={vi.fn()}
      value={[{ itemId: rice.id, quantity: "100" }]}
      onChange={vi.fn()}
    />,
  );
}

function foundItems(...data: Item[]) {
  vi.mocked(listItems).mockResolvedValue({
    data,
    pagination: { page: 1, limit: 20, total: data.length, totalPages: 1 },
  });
}

function searchFor(text: string) {
  const search = screen.getByPlaceholderText("Buscar item...");
  fireEvent.focus(search);
  fireEvent.change(search, { target: { value: text } });
}

describe("MealItemsEditor", () => {
  beforeEach(() => {
    vi.mocked(listItems).mockResolvedValue({
      data: [],
      pagination: { page: 1, limit: 8, total: 0, totalPages: 0 },
    });
  });

  test("shows the fiber of the quantity", () => {
    renderEditor();

    expect(within(screen.getByRole("row", { name: /Rice/ })).getByText("1.6g")).toBeInTheDocument();
  });

  test("offers to register the item searched for when none is found", async () => {
    renderEditor();

    searchFor("  tapioca ");
    expect(await screen.findByText("Nenhum item encontrado.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: 'Cadastrar "tapioca"' }));

    const dialog = screen.getByRole("dialog", { name: "Novo item" });
    expect(within(dialog).getByLabelText(/Nome/)).toHaveValue("tapioca");
  });

  test("offers to register an item even when others are found", async () => {
    foundItems({ ...rice, id: 4, name: "Rice cake" });
    renderEditor();

    searchFor("rice c");

    expect(await screen.findByRole("button", { name: /Rice cake/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: 'Cadastrar "rice c"' })).toBeInTheDocument();
  });

  test("does not offer to register a name that already exists", async () => {
    foundItems({ ...rice, id: 4, name: "Brown rice" });
    renderEditor();

    searchFor("brown RICE");

    expect(await screen.findByRole("button", { name: /Brown rice/ })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Cadastrar/ })).not.toBeInTheDocument();
  });

  test("does not offer to register an item before anything is typed", async () => {
    renderEditor();

    fireEvent.focus(screen.getByPlaceholderText("Buscar item..."));

    expect(await screen.findByText("Nenhum item cadastrado ainda.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Cadastrar/ })).not.toBeInTheDocument();
  });

  test("keeps the results open while the focus moves into them, closing when it leaves", async () => {
    renderEditor();
    searchFor("tapioca");
    const search = screen.getByPlaceholderText("Buscar item...");
    const register = await screen.findByRole("button", { name: /Cadastrar/ });

    fireEvent.blur(search, { relatedTarget: register });
    expect(register).toBeInTheDocument();

    fireEvent.blur(register, { relatedTarget: null });
    expect(register).not.toBeInTheDocument();
  });

  test("labels every data cell with its column, so a row can be read on its own as a card", () => {
    renderEditor();

    const headers = screen
      .getAllByRole("columnheader")
      .map((th) => th.textContent)
      .filter(Boolean);
    const row = screen.getByRole("row", { name: /Rice/ });
    const labels = within(row)
      .getAllByRole("cell")
      .map((td) => td.getAttribute("data-label"))
      .filter(Boolean);

    expect(labels).toEqual(headers);
  });
});
