import { useCallback } from "react";
import { getRecipe } from "../services/recipeService";
import { useAsync } from "./useAsync";

const RECIPE_NOT_FOUND = "Receita não encontrada.";

export function useRecipe(recipeId: number | null) {
  const load = useCallback(
    (signal: AbortSignal) =>
      recipeId === null ? Promise.reject(new Error(RECIPE_NOT_FOUND)) : getRecipe(recipeId, signal),
    [recipeId],
  );
  return useAsync(load);
}
