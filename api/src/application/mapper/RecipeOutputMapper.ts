import Recipe from "../../domain/entity/Recipe";
import { FiberTotal } from "../../domain/service/totalFiber";
import { NutrientsOutput } from "./NutrientsOutput";

export type RecipeItemOutput = {
  itemId: number;
  name: string;
  unit: string;
  quantity: number;
};

export type RecipeOutput = {
  id: number;
  name: string;
  servings: number;
  perServing: NutrientsOutput & { fiber: FiberTotal };
  items: RecipeItemOutput[];
};

export function toRecipeOutput(recipe: Recipe): RecipeOutput {
  const { calories, fiber, ...macronutrients } = recipe.getNutrientsPerServing();
  return {
    id: recipe.getId()!,
    name: recipe.getName(),
    servings: recipe.getServings(),
    perServing: { calories, macronutrients, fiber },
    items: recipe.getItems().map((item) => ({
      itemId: item.getItemId(),
      name: item.getName(),
      unit: item.getUnit(),
      quantity: item.getQuantity(),
    })),
  };
}
