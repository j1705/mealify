import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { useHomeSummary } from "../../src/hooks/useHomeSummary";
import * as itemService from "../../src/services/itemService";
import * as mealService from "../../src/services/mealService";
import type { Meal } from "../../src/types/Meal";

const DAY = "2026-12-15";
const OTHER_DAY = "2026-12-16";
const dayTotals = {
  date: DAY,
  mealCount: 3,
  calories: 1800,
  macronutrients: { protein: 120, carbohydrate: 200, fat: 60 },
  fiber: { amount: 18, itemsWithoutData: 1 },
};
const lunch = { id: 2, mealType: { id: 3, name: "Almoço" } } as Meal;
const breakfast = { id: 1, mealType: { id: 1, name: "Café da manhã" } } as Meal;
const page = (data: Meal[]) => ({
  data,
  pagination: { page: 1, limit: 100, total: data.length, totalPages: 1 },
});

function stubServices() {
  const listMeals = vi.spyOn(mealService, "listMeals").mockResolvedValue(page([lunch, breakfast]));
  const getDailyTotals = vi.spyOn(mealService, "getDailyTotals").mockResolvedValue(dayTotals);
  const getMostUsedItems = vi
    .spyOn(itemService, "getMostUsedItems")
    .mockResolvedValue([{ id: 9, name: "Rice", unit: "g", mealCount: 3 }]);
  const countItems = vi.spyOn(itemService, "countItems").mockResolvedValue(36);
  return { listMeals, getDailyTotals, getMostUsedItems, countItems };
}

describe("useHomeSummary", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("asks the API for the totals and every meal of the day, and the most used items", async () => {
    const { listMeals, getDailyTotals, getMostUsedItems, countItems } = stubServices();

    const { result } = renderHook(() => useHomeSummary(DAY));
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(getDailyTotals).toHaveBeenCalledWith(DAY, expect.any(AbortSignal));
    expect(listMeals).toHaveBeenCalledOnce();
    expect(listMeals).toHaveBeenCalledWith(
      { date: DAY, page: 1, limit: 100 },
      expect.any(AbortSignal),
    );
    expect(getMostUsedItems).toHaveBeenCalledWith(5, expect.any(AbortSignal));
    expect(countItems).toHaveBeenCalledWith(expect.any(AbortSignal));
    expect(result.current).toMatchObject({
      dayMealCount: 3,
      dayTotals: { calories: 1800, protein: 120, carbohydrate: 200, fat: 60 },
      dayFiber: { amount: 18, itemsWithoutData: 1 },
      mostUsedItems: [{ id: 9, name: "Rice", unit: "g", mealCount: 3 }],
      itemCount: 36,
      error: null,
    });
  });

  test("lists the meals of the day in the order they were registered", async () => {
    stubServices();

    const { result } = renderHook(() => useHomeSummary(DAY));
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.dayMeals).toEqual([breakfast, lunch]);
  });

  test("loads the day again when another one is chosen, but not the most used items", async () => {
    const { listMeals, getDailyTotals, getMostUsedItems } = stubServices();
    const { result, rerender } = renderHook(({ date }) => useHomeSummary(date), {
      initialProps: { date: DAY },
    });
    await waitFor(() => expect(result.current.loading).toBe(false));

    rerender({ date: OTHER_DAY });
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(getDailyTotals).toHaveBeenLastCalledWith(OTHER_DAY, expect.any(AbortSignal));
    expect(listMeals).toHaveBeenLastCalledWith(
      { date: OTHER_DAY, page: 1, limit: 100 },
      expect.any(AbortSignal),
    );
    expect(getMostUsedItems).toHaveBeenCalledOnce();
  });

  test("is loading until every part has answered", () => {
    stubServices();
    vi.spyOn(itemService, "countItems").mockReturnValue(new Promise(() => {}));

    const { result } = renderHook(() => useHomeSummary(DAY));

    expect(result.current.loading).toBe(true);
  });

  test("exposes the first error", async () => {
    stubServices();
    vi.spyOn(itemService, "getMostUsedItems").mockRejectedValue(new Error("Falhou"));

    const { result } = renderHook(() => useHomeSummary(DAY));

    await waitFor(() => expect(result.current.error).toBe("Falhou"));
  });

  test("starts with no meals and zero totals", () => {
    stubServices();
    vi.spyOn(mealService, "getDailyTotals").mockReturnValue(new Promise(() => {}));
    vi.spyOn(mealService, "listMeals").mockReturnValue(new Promise(() => {}));

    const { result } = renderHook(() => useHomeSummary(DAY));

    expect(result.current.dayMealCount).toBe(0);
    expect(result.current.dayMeals).toEqual([]);
    expect(result.current.dayTotals).toEqual({ calories: 0, protein: 0, carbohydrate: 0, fat: 0 });
    expect(result.current.dayFiber).toEqual({ amount: 0, itemsWithoutData: 0 });
  });
});
