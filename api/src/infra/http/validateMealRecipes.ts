import { MealRecipeInput } from "../../application/usecase/meal/MealInput";
import BadRequestError from "./BadRequestError";
import { isResourceId } from "./resourceId";
import validateItemQuantities from "./validateItemQuantities";

export default function validateMealRecipes(
  recipes: unknown,
): asserts recipes is MealRecipeInput[] {
  if (!Array.isArray(recipes)) throw new BadRequestError("Recipes must be an array");
  for (const recipe of recipes) validateMealRecipe(recipe ?? {});
}

function validateMealRecipe({
  recipeId,
  name,
  portions,
  customized,
  items,
}: Partial<Record<keyof MealRecipeInput, unknown>>) {
  if (recipeId !== null && !isResourceId(recipeId)) throw new BadRequestError("Invalid recipe id");
  if (typeof name !== "string") throw new BadRequestError("Invalid recipe name");
  if (typeof portions !== "number") throw new BadRequestError("Invalid recipe portions");
  if (typeof customized !== "boolean") throw new BadRequestError("Invalid recipe customization");
  validateItemQuantities(items);
}
