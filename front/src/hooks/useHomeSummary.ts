import { useCallback } from "react";
import { countItems, getMostUsedItems } from "../services/itemService";
import { getDailyTotals, listMeals } from "../services/mealService";
import type { MostUsedItem } from "../types/Item";
import type { Meal } from "../types/Meal";
import { NO_FIBER } from "../utils/fiber";
import { toMacroTotals, type MacroTotals } from "../utils/nutrition";
import { useAsync } from "./useAsync";

const DAY_MEALS_LIMIT = 100;
const MOST_USED_ITEMS_LIMIT = 5;
const NO_MEALS: Meal[] = [];
const NO_ITEMS: MostUsedItem[] = [];
const NO_TOTALS: MacroTotals = { calories: 0, protein: 0, carbohydrate: 0, fat: 0 };

function loadMostUsedItems(signal: AbortSignal) {
  return getMostUsedItems(MOST_USED_ITEMS_LIMIT, signal);
}

function loadItemCount(signal: AbortSignal) {
  return countItems(signal);
}

export function useHomeSummary(date: string) {
  const loadDayTotals = useCallback((signal: AbortSignal) => getDailyTotals(date, signal), [date]);
  const loadDayMeals = useCallback(
    async (signal: AbortSignal) => {
      const { data } = await listMeals({ date, page: 1, limit: DAY_MEALS_LIMIT }, signal);
      return data.toReversed();
    },
    [date],
  );
  const dayTotals = useAsync(loadDayTotals);
  const dayMeals = useAsync(loadDayMeals);
  const mostUsed = useAsync(loadMostUsedItems);
  const itemCount = useAsync(loadItemCount);
  const parts = [dayTotals, dayMeals, mostUsed, itemCount];

  return {
    dayMealCount: dayTotals.data?.mealCount ?? 0,
    dayTotals: dayTotals.data ? toMacroTotals(dayTotals.data) : NO_TOTALS,
    dayFiber: dayTotals.data?.fiber ?? NO_FIBER,
    dayMeals: dayMeals.data ?? NO_MEALS,
    mostUsedItems: mostUsed.data ?? NO_ITEMS,
    itemCount: itemCount.data,
    loading: parts.some((part) => part.loading),
    error: parts.find((part) => part.error)?.error ?? null,
  };
}
