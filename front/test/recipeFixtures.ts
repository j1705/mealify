import type { Item } from "../src/types/Item";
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

export function pageOf<T>(...data: T[]) {
  return { data, pagination: { page: 1, limit: 8, total: data.length, totalPages: 1 } };
}
