import Meal, { MealTypeSummary } from "../../domain/entity/Meal";
import { FiberTotal } from "../../domain/service/totalFiber";
import { NutrientsOutput } from "./NutrientsOutput";

export type MealItemOutput = NutrientsOutput & {
  itemId: number;
  name: string;
  unit: string;
  quantity: number;
  fiber: number | null;
};

export type MealNutrientsOutput = NutrientsOutput & { fiber: FiberTotal };

export type MealMutationOutput = MealNutrientsOutput & {
  message: string;
  mealId: number;
  items: MealItemOutput[];
};

export type MealOutput = MealNutrientsOutput & {
  id: number;
  mealType: MealTypeSummary;
  description: string | null;
  date: string;
  createdAt: Date;
  items: MealItemOutput[];
};

export function toNutrientsOutput(meal: Meal): MealNutrientsOutput {
  return {
    calories: meal.getCalories(),
    macronutrients: meal.getMacronutrients(),
    fiber: meal.getFiber(),
  };
}

export function toMealItemsOutput(meal: Meal): MealItemOutput[] {
  return meal.getItems().map((item) => ({
    itemId: item.getItemId(),
    name: item.getName(),
    unit: item.getUnit(),
    quantity: item.getQuantity(),
    calories: item.getCalories(),
    macronutrients: item.getMacronutrients(),
    fiber: item.getFiber(),
  }));
}

export function toMealOutput(meal: Meal): MealOutput {
  return {
    id: meal.getId()!,
    mealType: meal.getMealType(),
    description: meal.getDescription(),
    date: meal.getDate(),
    createdAt: meal.getCreatedAt(),
    ...toNutrientsOutput(meal),
    items: toMealItemsOutput(meal),
  };
}
