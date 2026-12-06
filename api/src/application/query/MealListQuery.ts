import { PaginationInput } from "./PaginationQuery";

export type MealListQuery = PaginationInput & {
  mealTypeId?: number | undefined;
  date?: string | undefined;
};
