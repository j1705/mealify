import { PaginationInput } from "./PaginationQuery";

export type MealListQuery = PaginationInput & {
  tagId?: number | undefined;
  date?: string | undefined;
};
