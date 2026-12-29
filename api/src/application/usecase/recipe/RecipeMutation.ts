import { ItemQuantityInput } from "../../service/findItemsWithQuantity";

export type RecipeInput = {
  name: string;
  servings: number;
  items: ItemQuantityInput[];
};

export type RecipeMutationOutput = { message: string; recipeId: number };
