import { PaginationInput } from "./PaginationQuery";

export type RecipeListQuery = PaginationInput & {
  search?: string | undefined;
};
