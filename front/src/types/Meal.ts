import type { FiberTotal, Macronutrients, Unit } from "./Nutrition";
import type { MealTypeSummary } from "./MealType";

export type MealItemInput = {
  itemId: number;
  quantity: number;
};

export type MealInput = {
  mealTypeId: number;
  description: string;
  date: string;
  items: MealItemInput[];
};

export type MealItem = MealItemInput & {
  name: string;
  unit: Unit;
  calories: number;
  macronutrients: Macronutrients;
  fiber: number | null;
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
};

export type DailyTotals = {
  date: string;
  mealCount: number;
  calories: number;
  macronutrients: Macronutrients;
  fiber: FiberTotal;
};
