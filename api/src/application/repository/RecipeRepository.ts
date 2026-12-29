import Recipe from "../../domain/entity/Recipe";
import { RecipeListQuery } from "../query/RecipeListQuery";

export type RecipeReader = Pick<RecipeRepository, "getRecipeById">;

export default interface RecipeRepository {
  saveRecipe(recipe: Recipe): Promise<{ recipeId: number }>;
  getRecipeById(userId: number, recipeId: number): Promise<Recipe | null>;
  getRecipes(userId: number, query: RecipeListQuery): Promise<{ recipes: Recipe[]; total: number }>;
  updateRecipe(recipe: Recipe): Promise<{ recipeId: number }>;
  deleteRecipe(userId: number, recipeId: number): Promise<void>;
}
