import { useSearchParams } from "react-router-dom";
import { isISODate, isPastOrToday } from "../utils/date";

export const DATE_PARAM = "date";

export function useDateParam(): string | undefined {
  const [searchParams] = useSearchParams();
  const date = searchParams.get(DATE_PARAM);
  if (!date || !isISODate(date) || !isPastOrToday(date)) return undefined;
  return date;
}
