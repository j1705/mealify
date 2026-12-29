import Meal, { MealTypeSummary } from "../../domain/entity/Meal";
import MealItem from "../../domain/entity/MealItem";
import MealRecipe from "../../domain/entity/MealRecipe";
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

export type MealRecipeOutput = MealNutrientsOutput & {
  recipeId: number | null;
  name: string;
  portions: number;
  customized: boolean;
  items: MealItemOutput[];
};

export type MealContentsOutput = MealNutrientsOutput & {
  items: MealItemOutput[];
  recipes: MealRecipeOutput[];
};

export type MealMutationOutput = MealContentsOutput & {
  message: string;
  mealId: number;
};

export type MealOutput = MealContentsOutput & {
  id: number;
  mealType: MealTypeSummary;
  description: string | null;
  date: string;
  createdAt: Date;
};

export function toMealContentsOutput(meal: Meal): MealContentsOutput {
  return {
    calories: meal.getCalories(),
    macronutrients: meal.getMacronutrients(),
    fiber: meal.getFiber(),
    items: meal.getItems().map(toMealItemOutput),
    recipes: meal.getRecipes().map(toMealRecipeOutput),
  };
}

function toMealRecipeOutput(recipe: MealRecipe): MealRecipeOutput {
  const { calories, fiber, ...macronutrients } = recipe.getNutrients();
  return {
    recipeId: recipe.getRecipeId(),
    name: recipe.getName(),
    portions: recipe.getPortions(),
    customized: recipe.isCustomized(),
    calories,
    macronutrients,
    fiber,
    items: recipe.getItems().map(toMealItemOutput),
  };
}

function toMealItemOutput(item: MealItem): MealItemOutput {
  return {
    itemId: item.getItemId(),
    name: item.getName(),
    unit: item.getUnit(),
    quantity: item.getQuantity(),
    calories: item.getCalories(),
    macronutrients: item.getMacronutrients(),
    fiber: item.getFiber(),
  };
}

export function toMealOutput(meal: Meal): MealOutput {
  return {
    id: meal.getId()!,
    mealType: meal.getMealType(),
    description: meal.getDescription(),
    date: meal.getDate(),
    createdAt: meal.getCreatedAt(),
    ...toMealContentsOutput(meal),
  };
}
