import type { Paginated } from "../types/Pagination";
import type { Recipe, RecipeInput } from "../types/Recipe";
import { withTrimmedName } from "../utils/text";
import { request } from "./http";

export type RecipeQuery = { search: string; page: number; limit: number };

export async function listRecipes(
  { search, page, limit }: RecipeQuery,
  signal?: AbortSignal,
): Promise<Paginated<Recipe>> {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  const term = search.trim();
  if (term) params.set("search", term);
  return request<Paginated<Recipe>>(`/recipes?${params}`, "Não foi possível carregar as receitas", {
    signal,
  });
}

export async function getRecipe(recipeId: number, signal?: AbortSignal): Promise<Recipe> {
  return request<Recipe>(`/recipes/${recipeId}`, "Não foi possível carregar a receita", { signal });
}

export async function createRecipe(input: RecipeInput): Promise<void> {
  await request("/recipes", "Não foi possível criar a receita", {
    method: "POST",
    body: withTrimmedName(input),
  });
}

export async function updateRecipe(recipeId: number, input: RecipeInput): Promise<void> {
  await request(`/recipes/${recipeId}`, "Não foi possível atualizar a receita", {
    method: "PUT",
    body: withTrimmedName(input),
  });
}

export async function deleteRecipe(recipeId: number): Promise<void> {
  await request(`/recipes/${recipeId}`, "Não foi possível excluir a receita", { method: "DELETE" });
}
