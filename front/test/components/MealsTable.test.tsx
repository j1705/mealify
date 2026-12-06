import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, test, vi } from "vitest";
import MealsTable from "../../src/components/meals/MealsTable";
import type { Meal } from "../../src/types/Meal";

const lunch: Meal = {
  id: 7,
  mealType: { id: 3, name: "Almoço" },
  description: "Feijoada",
  date: "2026-11-21",
  createdAt: "2026-11-21T12:00:00Z",
  calories: 450,
  macronutrients: { protein: 30, carbohydrate: 40, fat: 10 },
  items: [],
};

function renderTable(onDelete = vi.fn()) {
  render(
    <MemoryRouter>
      <MealsTable meals={[lunch]} onDelete={onDelete} />
    </MemoryRouter>,
  );
  return onDelete;
}

describe("MealsTable", () => {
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
