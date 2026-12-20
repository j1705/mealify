import MealDate from "../../domain/vo/MealDate";
import BadRequestError from "./BadRequestError";

export const MAX_RANGE_DAYS = 31;

const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

export type DateRange = { from: string; to: string };

export default class HandleDateRange {
  private value: DateRange;

  constructor(from: string | undefined, to: string | undefined) {
    if (!from || !to) throw new BadRequestError("From and to dates are required");
    if (!MealDate.isValid(from) || !MealDate.isValid(to) || to < from) {
      throw new BadRequestError("Invalid date range");
    }
    if (daysBetween(from, to) + 1 > MAX_RANGE_DAYS) {
      throw new BadRequestError(`Date range must be at most ${MAX_RANGE_DAYS} days`);
    }
    this.value = { from, to };
  }

  getValue() {
    return this.value;
  }
}

function daysBetween(from: string, to: string) {
  return (Date.parse(to) - Date.parse(from)) / MILLISECONDS_PER_DAY;
}
