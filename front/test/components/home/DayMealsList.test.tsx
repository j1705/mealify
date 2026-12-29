import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, test } from "vitest";
import DayMealsList from "../../../src/components/home/DayMealsList";
import type { Meal } from "../../../src/types/Meal";
import { beansInMeal } from "../../recipeFixtures";

const breakfast: Meal = {
  id: 7,
  mealType: { id: 1, name: "Café da manhã" },
  description: "Ovos e aveia",
  date: "2026-12-15",
  createdAt: "2026-12-15T10:00:00Z",
  calories: 299.4,
  macronutrients: { protein: 20, carbohydrate: 27.25, fat: 13 },
  fiber: { amount: 3.6, itemsWithoutData: 1 },
  recipes: [],
  items: [
    {
      itemId: 1,
      quantity: 2,
      name: "Ovo",
      unit: "unit",
      calories: 143,
      macronutrients: { protein: 13, carbohydrate: 1, fat: 10 },
      fiber: null,
    },
    {
      itemId: 2,
      quantity: 40,
      name: "Aveia",
      unit: "g",
      calories: 156.4,
      macronutrients: { protein: 7, carbohydrate: 26.25, fat: 3 },
      fiber: 3.6,
    },
  ],
};
const lunch: Meal = { ...breakfast, id: 8, mealType: { id: 3, name: "Almoço" }, description: null };

function renderList(meals: Meal[], { date = "2026-12-15", isToday = false } = {}) {
  render(
    <MemoryRouter>
      <DayMealsList meals={meals} date={date} isToday={isToday} />
    </MemoryRouter>,
  );
}

describe("DayMealsList", () => {
  test("lists the meals of the day with their type, description and calories", () => {
    renderList([breakfast, lunch]);

    const rows = screen.getAllByRole("button", { expanded: false });
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveTextContent("Café da manhã");
    expect(rows[0]).toHaveTextContent("Ovos e aveia");
    expect(rows[0]).toHaveTextContent("299 kcal");
    expect(rows[1]).toHaveTextContent("Almoço");
  });

  test("opens a meal to show its items, macronutrients and links", () => {
    renderList([breakfast, lunch]);

    fireEvent.click(screen.getByRole("button", { name: /Café da manhã/ }));

    expect(screen.getByRole("button", { name: /Café da manhã/ })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(screen.getByText("Ovo")).toBeInTheDocument();
    expect(screen.getByText("2 unidade")).toBeInTheDocument();
    expect(screen.getByText("40 g")).toBeInTheDocument();
    expect(screen.getByText("156 kcal")).toBeInTheDocument();
    expect(screen.getByText("Proteínas 20g")).toBeInTheDocument();
    expect(screen.getByText("Carboidratos 27.3g")).toBeInTheDocument();
    expect(screen.getByText("Gorduras 13g")).toBeInTheDocument();
    expect(screen.getByText("Fibras ≥ 3.6g")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver detalhes" })).toHaveAttribute("href", "/meals/7");
    expect(screen.getByRole("link", { name: "Editar" })).toHaveAttribute("href", "/meals/7/edit");
    expect(screen.queryAllByRole("link", { name: "Ver detalhes" })).toHaveLength(1);
  });

  test("shows a recipe of the meal, opening it to show its items", () => {
    renderList([{ ...breakfast, recipes: [beansInMeal] }]);
    fireEvent.click(screen.getByRole("button", { name: /Café da manhã/ }));

    const recipe = screen.getByRole("button", { name: /Bean pot/ });
    expect(recipe).toHaveTextContent("0.33 porções");
    expect(recipe).toHaveTextContent("40 kcal");
    expect(screen.queryByText("Beans")).not.toBeInTheDocument();
    fireEvent.click(recipe);

    expect(recipe).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Beans")).toBeInTheDocument();
    expect(screen.getByText("49.5 g")).toBeInTheDocument();
  });

  test("closes an open meal", () => {
    renderList([breakfast]);
    const row = screen.getByRole("button", { name: /Café da manhã/ });

    fireEvent.click(row);
    fireEvent.click(row);

    expect(row).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Ovo")).not.toBeInTheDocument();
  });

  test("offers to register a meal on a past day without any", () => {
    renderList([], { date: "2026-12-15" });

    expect(screen.getByText("Nenhuma refeição neste dia")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Registrar refeição neste dia" })).toHaveAttribute(
      "href",
      "/meals/new?date=2026-12-15",
    );
  });

  test("offers to register the first meal of today", () => {
    renderList([], { date: "2026-12-19", isToday: true });

    expect(screen.getByText("Nenhuma refeição hoje")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Nova refeição" })).toHaveAttribute(
      "href",
      "/meals/new",
    );
  });
});
