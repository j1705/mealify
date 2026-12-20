import { useCallback } from "react";
import { getDailyTotalsInRange } from "../services/mealService";
import { lastDayOfWeek } from "../utils/date";
import { useAsync } from "./useAsync";

export function useWeekTotals(weekStart: string) {
  const loadWeek = useCallback(
    (signal: AbortSignal) => getDailyTotalsInRange(weekStart, lastDayOfWeek(weekStart), signal),
    [weekStart],
  );
  const { data, loading, error } = useAsync(loadWeek);
  return { days: data, loading, error };
}
