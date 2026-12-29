import type { FiberTotal } from "../../types/Nutrition";
import type { Recipe, RecipeInput } from "../../types/Recipe";
import { formatDecimal, parseDecimal } from "../../utils/decimal";
import type { MacroTotals } from "../../utils/nutrition";
import {
  toItemQuantity,
  toItemQuantityDraft,
  type ItemQuantityDraft,
} from "../items/itemQuantityDraft";

export type RecipeFormValues = {
  name: string;
  servings: string;
  items: ItemQuantityDraft[];
};

type NutritionTotals = { totals: MacroTotals; fiber: FiberTotal };

const UNREADABLE_SERVINGS = 0;

export const EMPTY_RECIPE_FORM_VALUES: RecipeFormValues = { name: "", servings: "1", items: [] };

export function toRecipeFormValues({ name, servings, items }: Recipe): RecipeFormValues {
  return { name, servings: formatDecimal(servings), items: items.map(toItemQuantityDraft) };
}

export function parseServings(servings: string): number {
  return parseDecimal(servings) ?? UNREADABLE_SERVINGS;
}

export function toRecipeInput({ name, servings, items }: RecipeFormValues): RecipeInput {
  return { name, servings: parseServings(servings), items: items.map(toItemQuantity) };
}

export function perServing({ totals, fiber }: NutritionTotals, servings: number): NutritionTotals {
  return {
    totals: {
      calories: totals.calories / servings,
      protein: totals.protein / servings,
      carbohydrate: totals.carbohydrate / servings,
      fat: totals.fat / servings,
    },
    fiber: { ...fiber, amount: fiber.amount === null ? null : fiber.amount / servings },
  };
}
