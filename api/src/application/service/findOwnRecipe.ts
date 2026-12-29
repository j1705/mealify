import Recipe from "../../domain/entity/Recipe";
import { RecipeNotFoundError } from "../../domain/error/DomainError";
import { RecipeReader } from "../repository/RecipeRepository";

export default async function findOwnRecipe(
  recipeReader: RecipeReader,
  userId: number,
  recipeId: number,
): Promise<Recipe> {
  const recipe = await recipeReader.getRecipeById(userId, recipeId);
  if (!recipe) throw new RecipeNotFoundError();
  return recipe;
}
