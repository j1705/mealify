import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import MealsTable from "../../src/components/meals/MealsTable";
import type { Meal } from "../../src/types/Meal";
import { beansInMeal } from "../recipeFixtures";

const lunch: Meal = {
  id: 7,
  mealType: { id: 3, name: "Almoço" },
  description: "Feijoada",
  date: "2026-11-21",
  createdAt: "2026-11-21T12:00:00Z",
  calories: 450,
  macronutrients: { protein: 30, carbohydrate: 40, fat: 10 },
  fiber: { amount: 12.6, itemsWithoutData: 1 },
  recipes: [],
  items: [
    {
      itemId: 1,
      quantity: 150,
      name: "Feijão preto cozido",
      unit: "g",
      calories: 117,
      macronutrients: { protein: 7.4, carbohydrate: 21.3, fat: 0.8 },
      fiber: 12.6,
    },
    {
      itemId: 2,
      quantity: 100,
      name: "Arroz branco cozido",
      unit: "g",
      calories: 128,
      macronutrients: { protein: 2.5, carbohydrate: 28.1, fat: 0.2 },
      fiber: null,
    },
  ],
};

function renderTable(onDelete = vi.fn(), meal = lunch) {
  render(
    <MemoryRouter>
      <MealsTable meals={[meal]} onDelete={onDelete} />
    </MemoryRouter>,
  );
  return onDelete;
}

function lunchRow() {
  return screen.getByRole("row", { name: /Almoço/ });
}

describe("MealsTable", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 20, 12));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test("heads each row with the meal type", () => {
    renderTable();

    expect(screen.getByRole("rowheader", { name: /Almoço/ })).toBeInTheDocument();
  });

  test("shows the day by its weekday, without the year of the current one", () => {
    renderTable();

    expect(within(lunchRow()).getByText("sáb · 21/11")).toBeInTheDocument();
  });

  test("tells how many items the meal has", () => {
    renderTable();

    expect(within(lunchRow()).getByText("2 itens")).toBeInTheDocument();
  });

  test.each([
    [{ recipes: [beansInMeal] }, "2 itens e 1 receita"],
    [{ items: [], recipes: [beansInMeal, beansInMeal] }, "2 receitas"],
  ])("tells the recipes apart from the items", (contents, label) => {
    renderTable(vi.fn(), { ...lunch, ...contents });

    expect(within(lunchRow()).getByText(label)).toBeInTheDocument();
  });

  test("names every macronutrient cell in full", () => {
    renderTable();

    const row = lunchRow();
    expect(within(row).getByRole("cell", { name: "Proteínas 30g" })).toBeInTheDocument();
    expect(within(row).getByRole("cell", { name: "Carboidratos 40g" })).toBeInTheDocument();
    expect(within(row).getByRole("cell", { name: "Gorduras 10g" })).toBeInTheDocument();
  });

  test("shows the fiber, telling when it is only part of it", () => {
    renderTable();

    expect(screen.getByRole("columnheader", { name: "Fibras" })).toBeInTheDocument();
    const cell = within(lunchRow()).getByRole("cell", { name: "Fibras pelo menos 12.6g" });
    expect(cell).toHaveTextContent("≥ 12.6g");
  });

  test("links the meal type to its details", () => {
    renderTable();

    expect(screen.getByRole("link", { name: "Almoço" })).toHaveAttribute("href", "/meals/7");
  });

  test("shows the description under the meal type", () => {
    renderTable();

    expect(screen.getByText("Feijoada")).toBeInTheDocument();
  });

  test("links to the edit page", () => {
    renderTable();

    expect(screen.getByRole("link", { name: "Editar Almoço" })).toHaveAttribute(
      "href",
      "/meals/7/edit",
    );
  });

  test("asks to delete the meal", () => {
    const onDelete = renderTable();

    fireEvent.click(screen.getByRole("button", { name: "Excluir Almoço" }));

    expect(onDelete).toHaveBeenCalledWith(lunch);
  });
});
