import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, test, vi } from "vitest";
import ItemsTable from "../../src/components/items/ItemsTable";
import type { Item } from "../../src/types/Item";

const rice: Item = {
  id: 4,
  name: "Arroz, tipo 1, cozido",
  unit: "g",
  calories: 128,
  macronutrients: { protein: 2.5, carbohydrate: 28.1, fat: 0.2 },
  fiber: 1.6,
};

const egg: Item = {
  id: 9,
  name: "Ovo, de galinha, inteiro, cozido",
  unit: "unit",
  calories: 73,
  macronutrients: { protein: 6.6, carbohydrate: 0.3, fat: 4.8 },
  fiber: null,
};

function renderTable(onDelete = vi.fn()) {
  render(
    <MemoryRouter>
      <ItemsTable items={[rice, egg]} onDelete={onDelete} />
    </MemoryRouter>,
  );
  return onDelete;
}

function riceRow() {
  return screen.getByRole("row", { name: /Arroz, tipo 1, cozido/ });
}

describe("ItemsTable", () => {
  test("heads each row with the item name", () => {
    renderTable();

    expect(screen.getByRole("rowheader", { name: /Arroz, tipo 1, cozido/ })).toBeInTheDocument();
  });

  test("shows the measure the nutrients refer to under the name", () => {
    renderTable();

    expect(screen.getByRole("rowheader", { name: /Arroz/ })).toHaveTextContent("por 100g");
    expect(screen.getByRole("rowheader", { name: /Ovo/ })).toHaveTextContent("por unidade");
  });

  test("has no unit column, since the measure is under the name", () => {
    renderTable();

    expect(screen.queryByRole("columnheader", { name: "Unidade" })).not.toBeInTheDocument();
  });

  test("names every macronutrient cell in full", () => {
    renderTable();

    const row = riceRow();
    expect(within(row).getByRole("cell", { name: "Proteínas 2.5g" })).toBeInTheDocument();
    expect(within(row).getByRole("cell", { name: "Carboidratos 28.1g" })).toBeInTheDocument();
    expect(within(row).getByRole("cell", { name: "Gorduras 0.2g" })).toBeInTheDocument();
  });

  test("shows the fiber, telling when it is unknown", () => {
    renderTable();

    expect(screen.getByRole("columnheader", { name: "Fibras" })).toBeInTheDocument();
    expect(within(riceRow()).getByRole("cell", { name: "Fibras 1.6g" })).toBeInTheDocument();
    const unknown = screen.getByRole("cell", { name: "Fibras sem informação" });
    expect(unknown).toHaveTextContent("—");
  });

  test("shows the calories with their unit", () => {
    renderTable();

    expect(within(riceRow()).getByRole("cell", { name: "128 kcal" })).toBeInTheDocument();
  });

  test("links to the edit page", () => {
    renderTable();

    expect(screen.getByRole("link", { name: "Editar Arroz, tipo 1, cozido" })).toHaveAttribute(
      "href",
      "/items/4/edit",
    );
  });

  test("asks to delete the item", () => {
    const onDelete = renderTable();

    fireEvent.click(screen.getByRole("button", { name: "Excluir Arroz, tipo 1, cozido" }));

    expect(onDelete).toHaveBeenCalledWith(rice);
  });
});
