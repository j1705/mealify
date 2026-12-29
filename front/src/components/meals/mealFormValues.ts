import type { ItemQuantity } from "../../types/ItemQuantity";
import type { Meal, MealInput } from "../../types/Meal";
import {
  hasInvalidItemQuantity,
  INVALID_ITEM_QUANTITY,
  toItemQuantity,
  toItemQuantityDraft,
  type ItemQuantityDraft,
} from "../items/itemQuantityDraft";
import {
  hasInvalidPortions,
  hasInvalidQuantity,
  itemQuantitiesOf,
  toMealRecipeDrafts,
  toMealRecipeInput,
  type MealRecipeDraft,
} from "./mealRecipeDraft";

export type MealFormValues = Omit<MealInput, "mealTypeId" | "items" | "recipes"> & {
  mealTypeId: number | null;
  items: ItemQuantityDraft[];
  recipes: MealRecipeDraft[];
};

const UNSELECTED_MEAL_TYPE = 0;

export function toMealFormValues(meal: Meal): MealFormValues {
  return {
    mealTypeId: meal.mealType.id,
    description: meal.description ?? "",
    date: meal.date,
    items: meal.items.map(toItemQuantityDraft),
    recipes: toMealRecipeDrafts(meal.recipes),
  };
}

export function toMealInput({ mealTypeId, items, recipes, ...rest }: MealFormValues): MealInput {
  return {
    ...rest,
    mealTypeId: mealTypeId ?? UNSELECTED_MEAL_TYPE,
    items: items.map(toItemQuantity),
    recipes: recipes.map(toMealRecipeInput),
  };
}

type MealContents = Pick<MealFormValues, "items" | "recipes">;

export function allItemQuantities({ items, recipes }: MealContents): ItemQuantity[] {
  return [...items.map(toItemQuantity), ...recipes.flatMap(itemQuantitiesOf)];
}

export function validateMealContents({ items, recipes }: MealContents): string | undefined {
  if (items.length === 0 && recipes.length === 0) return "Adicione pelo menos um item ou receita.";
  if (recipes.some(hasInvalidPortions))
    return "As porções de cada receita devem ser maiores que 0.";
  if (hasInvalidItemQuantity(items) || recipes.some(hasInvalidQuantity))
    return INVALID_ITEM_QUANTITY;
  return undefined;
}
