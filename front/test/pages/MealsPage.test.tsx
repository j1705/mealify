import { act, fireEvent, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import MealsPage from "../../src/pages/meals/MealsPage";
import { listMeals } from "../../src/services/mealService";
import { listMealTypes } from "../../src/services/mealTypeService";
import type { Meal } from "../../src/types/Meal";
import type { Paginated } from "../../src/types/Pagination";
import { dinnerMealType, visibleMealTypes } from "../mealTypeFixtures";
import { renderWithProviders } from "../renderWithProviders";
import CurrentLocation from "../CurrentLocation";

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
  fiber: { amount: 0, itemsWithoutData: 0 },
  items: [],
  recipes: [],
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
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 19, 12, 0));
    vi.mocked(listMeals).mockResolvedValue(pageOf([lunch]));
    vi.mocked(listMealTypes).mockResolvedValue(visibleMealTypes);
  });

  afterEach(() => {
    vi.useRealTimers();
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
    fireEvent.click(screen.getByRole("button", { name: "Limpar filtros" }));

    expect(await screen.findByRole("link", { name: "Almoço" })).toBeInTheDocument();
    expect(filter).toHaveValue("");
  });

  describe("on a day from the address", () => {
    test("lists only the meals of that day", async () => {
      renderWithProviders(<MealsPage />, { route: "/meals?date=2026-11-21" });

      expect(await screen.findByRole("link", { name: "Almoço" })).toBeInTheDocument();
      expect(screen.getByText("Dia 21/11/2026")).toBeInTheDocument();
      expect(listMeals).toHaveBeenCalledWith(
        { mealTypeId: undefined, date: "2026-11-21", page: 1, limit: 8 },
        expect.any(AbortSignal),
      );
    });

    test("filters the day by meal type too", async () => {
      renderWithProviders(<MealsPage />, { route: "/meals?date=2026-11-21" });
      const filter = await screen.findByRole("combobox", { name: "Filtrar por tipo" });
      await screen.findByRole("option", { name: dinnerMealType.name });

      fireEvent.change(filter, { target: { value: String(dinnerMealType.id) } });
      await flush();

      expect(listMeals).toHaveBeenLastCalledWith(
        { mealTypeId: dinnerMealType.id, date: "2026-11-21", page: 1, limit: 8 },
        expect.any(AbortSignal),
      );
    });

    test("goes back to every day when the day filter is removed", async () => {
      renderWithProviders(
        <>
          <MealsPage />
          <CurrentLocation />
        </>,
        { route: "/meals?date=2026-11-21" },
      );
      await screen.findByRole("link", { name: "Almoço" });

      fireEvent.click(screen.getByRole("button", { name: "Remover filtro do dia" }));
      await flush();

      expect(screen.queryByText("Dia 21/11/2026")).not.toBeInTheDocument();
      expect(screen.getByTestId("location")).toHaveTextContent(/^\/meals$/);
      expect(listMeals).toHaveBeenLastCalledWith(
        { mealTypeId: undefined, date: undefined, page: 1, limit: 8 },
        expect.any(AbortSignal),
      );
    });

    test("tells there is no meal that day, and clears every filter on request", async () => {
      vi.mocked(listMeals).mockResolvedValue(pageOf([]));
      renderWithProviders(<MealsPage />, { route: "/meals?date=2026-11-20" });

      expect(await screen.findByText("Nenhuma refeição encontrada")).toBeInTheDocument();
      expect(screen.queryByText("Nenhuma refeição cadastrada")).not.toBeInTheDocument();
      vi.mocked(listMeals).mockResolvedValue(pageOf([lunch]));
      fireEvent.click(screen.getByRole("button", { name: "Limpar filtros" }));

      expect(await screen.findByRole("link", { name: "Almoço" })).toBeInTheDocument();
      expect(screen.queryByText("Dia 20/11/2026")).not.toBeInTheDocument();
    });

    test.each(["2026-12-20", "2026-02-30"])("ignores the day %s", async (date) => {
      renderWithProviders(<MealsPage />, { route: `/meals?date=${date}` });

      expect(await screen.findByRole("link", { name: "Almoço" })).toBeInTheDocument();
      expect(screen.queryByText(/^Dia /)).not.toBeInTheDocument();
      expect(listMeals).toHaveBeenCalledWith(
        { mealTypeId: undefined, date: undefined, page: 1, limit: 8 },
        expect.any(AbortSignal),
      );
    });
  });
});
