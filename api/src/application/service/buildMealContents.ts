import MealItem from "../../domain/entity/MealItem";
import MealRecipe from "../../domain/entity/MealRecipe";
import { ItemReader } from "../repository/ItemRepository";
import { RecipeReader } from "../repository/RecipeRepository";
import buildMealItems from "./buildMealItems";
import { ItemQuantityInput } from "./findItemsWithQuantity";
import findOwnRecipe from "./findOwnRecipe";

export type MealRecipeInput = {
  recipeId: number | null;
  name: string;
  portions: number;
  customized: boolean;
  items: ItemQuantityInput[];
};

export type MealContentsInput = { items: ItemQuantityInput[]; recipes?: MealRecipeInput[] };

export type MealContents = { items: MealItem[]; recipes: MealRecipe[] };

export default async function buildMealContents(
  itemReader: ItemReader,
  recipeReader: RecipeReader,
  userId: number,
  { items, recipes = [] }: MealContentsInput,
): Promise<MealContents> {
  const mealItems = await buildMealItems(itemReader, items);
  const mealRecipes: MealRecipe[] = [];
  for (const recipe of recipes) {
    if (recipe.recipeId !== null) await findOwnRecipe(recipeReader, userId, recipe.recipeId);
    mealRecipes.push(
      new MealRecipe({ ...recipe, items: await buildMealItems(itemReader, recipe.items) }),
    );
  }
  return { items: mealItems, recipes: mealRecipes };
}
