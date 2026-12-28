import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { useWeekTotals } from "../../src/hooks/useWeekTotals";
import * as mealService from "../../src/services/mealService";

const monday = {
  date: "2026-12-14",
  mealCount: 2,
  calories: 1100,
  macronutrients: { protein: 60, carbohydrate: 120, fat: 30 },
  fiber: { amount: 9, itemsWithoutData: 0 },
};

describe("useWeekTotals", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("asks the API for the totals from Monday to Sunday", async () => {
    const getDailyTotalsInRange = vi
      .spyOn(mealService, "getDailyTotalsInRange")
      .mockResolvedValue([monday]);

    const { result } = renderHook(() => useWeekTotals("2026-12-14"));

    await waitFor(() => expect(result.current.days).toEqual([monday]));
    expect(getDailyTotalsInRange).toHaveBeenCalledWith(
      "2026-12-14",
      "2026-12-20",
      expect.any(AbortSignal),
    );
    expect(result.current.error).toBeNull();
  });

  test("loads another week when it changes", async () => {
    const getDailyTotalsInRange = vi
      .spyOn(mealService, "getDailyTotalsInRange")
      .mockResolvedValue([monday]);
    const { rerender } = renderHook(({ weekStart }) => useWeekTotals(weekStart), {
      initialProps: { weekStart: "2026-12-14" },
    });

    rerender({ weekStart: "2026-12-07" });

    await waitFor(() =>
      expect(getDailyTotalsInRange).toHaveBeenLastCalledWith(
        "2026-12-07",
        "2026-12-13",
        expect.any(AbortSignal),
      ),
    );
  });

  test("exposes the error", async () => {
    vi.spyOn(mealService, "getDailyTotalsInRange").mockRejectedValue(new Error("Falhou"));

    const { result } = renderHook(() => useWeekTotals("2026-12-14"));

    await waitFor(() => expect(result.current.error).toBe("Falhou"));
    expect(result.current.days).toBeUndefined();
  });
});
