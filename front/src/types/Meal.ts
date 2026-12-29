import type { FiberTotal, Macronutrients, Unit } from "./Nutrition";
import type { ItemQuantity } from "./ItemQuantity";
import type { MealTypeSummary } from "./MealType";

export type MealInput = {
  mealTypeId: number;
  description: string;
  date: string;
  items: ItemQuantity[];
  recipes: MealRecipeInput[];
};

export type MealRecipeInput = {
  recipeId: number | null;
  name: string;
  portions: number;
  customized: boolean;
  items: ItemQuantity[];
};

export type MealItem = ItemQuantity & {
  name: string;
  unit: Unit;
  calories: number;
  macronutrients: Macronutrients;
  fiber: number | null;
};

export type MealRecipe = Omit<MealRecipeInput, "items"> & {
  calories: number;
  macronutrients: Macronutrients;
  fiber: FiberTotal;
  items: MealItem[];
};

export type Meal = {
  id: number;
  mealType: MealTypeSummary;
  description: string | null;
  date: string;
  createdAt: string;
  calories: number;
  macronutrients: Macronutrients;
  fiber: FiberTotal;
  items: MealItem[];
  recipes: MealRecipe[];
};

export type DailyTotals = {
  date: string;
  mealCount: number;
  calories: number;
  macronutrients: Macronutrients;
  fiber: FiberTotal;
};
