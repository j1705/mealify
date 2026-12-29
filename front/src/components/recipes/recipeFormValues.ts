import type { FieldErrors } from "../../hooks/useFormValidation";
import type { FiberTotal } from "../../types/Nutrition";
import type { Recipe, RecipeInput } from "../../types/Recipe";
import { formatDecimal, parseDecimal } from "../../utils/decimal";
import type { MacroTotals } from "../../utils/nutrition";
import { validateName } from "../../utils/validation";
import {
  toItemQuantity,
  toItemQuantityDraft,
  type ItemQuantityDraft,
} from "../items/itemQuantityDraft";

export type RecipeIdentity = { name: string; servings: string };

export type RecipeFormValues = RecipeIdentity & {
  items: ItemQuantityDraft[];
};

type NutritionTotals = { totals: MacroTotals; fiber: FiberTotal };

const UNREADABLE_SERVINGS = 0;

export const SINGLE_SERVING = 1;

export const EMPTY_RECIPE_FORM_VALUES: RecipeFormValues = { name: "", servings: "1", items: [] };

export function toRecipeFormValues({ name, servings, items }: Recipe): RecipeFormValues {
  return { name, servings: formatDecimal(servings), items: items.map(toItemQuantityDraft) };
}

export function parseServings(servings: string): number {
  return parseDecimal(servings) ?? UNREADABLE_SERVINGS;
}

export function validateRecipeIdentity({
  name,
  servings,
}: RecipeIdentity): FieldErrors<RecipeIdentity> {
  const errors: FieldErrors<RecipeIdentity> = {};
  const nameError = validateName(name);
  if (nameError) errors.name = nameError;
  if (parseServings(servings) <= 0) errors.servings = "Informe um rendimento maior que 0.";
  return errors;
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
