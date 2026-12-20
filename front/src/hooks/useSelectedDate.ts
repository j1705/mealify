import { useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { todayISODate } from "../utils/date";
import { DATE_PARAM, useDateParam } from "./useDateParam";

export function useSelectedDate() {
  const [, setSearchParams] = useSearchParams();
  const today = todayISODate();
  const selectedDate = useDateParam() ?? today;

  const selectDate = useCallback(
    (date: string) => {
      setSearchParams((params) => {
        if (date === todayISODate()) params.delete(DATE_PARAM);
        else params.set(DATE_PARAM, date);
        return params;
      });
    },
    [setSearchParams],
  );

  return { today, selectedDate, selectDate };
}
