import type { ItemQuantity } from "./ItemQuantity";
import type { FiberTotal, Macronutrients, Unit } from "./Nutrition";

export type RecipeItem = ItemQuantity & { name: string; unit: Unit };

export type Recipe = {
  id: number;
  name: string;
  servings: number;
  perServing: {
    calories: number;
    macronutrients: Macronutrients;
    fiber: FiberTotal;
  };
  items: RecipeItem[];
};

export type RecipeInput = Pick<Recipe, "name" | "servings"> & { items: ItemQuantity[] };
