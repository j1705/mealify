import type { Item } from "../src/types/Item";
import type { MealRecipe } from "../src/types/Meal";
import type { Recipe } from "../src/types/Recipe";

export const beans: Item = {
  id: 3,
  name: "Beans",
  unit: "g",
  calories: 80,
  macronutrients: { protein: 5, carbohydrate: 14, fat: 0.5 },
  fiber: 8,
};

export const beanPot: Recipe = {
  id: 7,
  name: "Bean pot",
  servings: 8,
  perServing: {
    calories: 120,
    macronutrients: { protein: 7.5, carbohydrate: 21, fat: 0.8 },
    fiber: { amount: 12, itemsWithoutData: 0 },
  },
  items: [{ itemId: beans.id, name: "Beans", unit: "g", quantity: 1200 }],
};

export const beansInMeal: MealRecipe = {
  recipeId: beanPot.id,
  name: "Bean pot",
  portions: 0.33,
  customized: true,
  calories: 40,
  macronutrients: { protein: 2.5, carbohydrate: 7, fat: 0.3 },
  fiber: { amount: 4, itemsWithoutData: 1 },
  items: [
    {
      itemId: beans.id,
      name: "Beans",
      unit: "g",
      quantity: 49.5,
      calories: 39.6,
      macronutrients: { protein: 2.5, carbohydrate: 6.9, fat: 0.2 },
      fiber: 4,
    },
  ],
};

export function pageOf<T>(...data: T[]) {
  return { data, pagination: { page: 1, limit: 8, total: data.length, totalPages: 1 } };
}
