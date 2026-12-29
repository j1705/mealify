import Recipe from "../../domain/entity/Recipe";
import { RecipeNotFoundError } from "../../domain/error/DomainError";
import RecipeRepository from "../repository/RecipeRepository";

export default async function findOwnRecipe(
  recipeRepository: RecipeRepository,
  userId: number,
  recipeId: number,
): Promise<Recipe> {
  const recipe = await recipeRepository.getRecipeById(userId, recipeId);
  if (!recipe) throw new RecipeNotFoundError();
  return recipe;
}
