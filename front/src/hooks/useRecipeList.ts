import { listRecipes } from "../services/recipeService";
import { usePagedSearch, type PageQuery } from "./usePagedSearch";

export function useRecipeList(query: PageQuery) {
  return usePagedSearch(listRecipes, query);
}
