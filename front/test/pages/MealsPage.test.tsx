import { act, fireEvent, screen } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import MealsPage from "../../src/pages/meals/MealsPage";
import { listMeals } from "../../src/services/mealService";
import { listMealTypes } from "../../src/services/mealTypeService";
import type { Meal } from "../../src/types/Meal";
import type { Paginated } from "../../src/types/Pagination";
import { dinnerMealType, visibleMealTypes } from "../mealTypeFixtures";
import { renderWithProviders } from "../renderWithProviders";

vi.mock("../../src/services/mealService");
vi.mock("../../src/services/mealTypeService");

const lunch: Meal = {
  id: 7,
  mealType: { id: 3, name: "Almoço" },
  description: null,
  date: "2026-11-21",
  createdAt: "2026-11-21T12:00:00Z",
  calories: 450,
  macronutrients: { protein: 30, carbohydrate: 40, fat: 10 },
  items: [],
};

function pageOf(meals: Meal[]): Paginated<Meal> {
  return {
    data: meals,
    pagination: { page: 1, limit: 8, total: meals.length, totalPages: 1 },
  };
}

async function flush() {
  await act(async () => {});
}

describe("MealsPage", () => {
  beforeEach(() => {
    vi.mocked(listMeals).mockResolvedValue(pageOf([lunch]));
    vi.mocked(listMealTypes).mockResolvedValue(visibleMealTypes);
  });

  test("lists the first page of every meal type", async () => {
    renderWithProviders(<MealsPage />, { route: "/meals" });

    expect(await screen.findByRole("link", { name: "Almoço" })).toBeInTheDocument();
    expect(listMeals).toHaveBeenCalledWith(
      { mealTypeId: undefined, page: 1, limit: 8 },
      expect.any(AbortSignal),
    );
  });

  test("filters by the chosen meal type right away", async () => {
    renderWithProviders(<MealsPage />, { route: "/meals" });
    const filter = await screen.findByRole("combobox", { name: "Filtrar por tipo" });
    await screen.findByRole("option", { name: dinnerMealType.name });

    fireEvent.change(filter, { target: { value: String(dinnerMealType.id) } });
    await flush();

    expect(listMeals).toHaveBeenLastCalledWith(
      { mealTypeId: dinnerMealType.id, page: 1, limit: 8 },
      expect.any(AbortSignal),
    );
  });

  test("offers to clear the filter when no meal has the chosen type", async () => {
    renderWithProviders(<MealsPage />, { route: "/meals" });
    const filter = await screen.findByRole("combobox", { name: "Filtrar por tipo" });
    await screen.findByRole("option", { name: dinnerMealType.name });
    vi.mocked(listMeals).mockResolvedValue(pageOf([]));

    fireEvent.change(filter, { target: { value: String(dinnerMealType.id) } });

    expect(await screen.findByText("Nenhuma refeição encontrada")).toBeInTheDocument();
    vi.mocked(listMeals).mockResolvedValue(pageOf([lunch]));
    fireEvent.click(screen.getByRole("button", { name: "Limpar filtro" }));

    expect(await screen.findByRole("link", { name: "Almoço" })).toBeInTheDocument();
    expect(filter).toHaveValue("");
  });
});
