import type { Meal, MealInput } from "../../types/Meal";
import {
  toItemQuantity,
  toItemQuantityDraft,
  type ItemQuantityDraft,
} from "../items/itemQuantityDraft";

export type MealFormValues = Omit<MealInput, "mealTypeId" | "items"> & {
  mealTypeId: number | null;
  items: ItemQuantityDraft[];
};

const UNSELECTED_MEAL_TYPE = 0;

export function toMealFormValues(meal: Meal): MealFormValues {
  return {
    mealTypeId: meal.mealType.id,
    description: meal.description ?? "",
    date: meal.date,
    items: meal.items.map(toItemQuantityDraft),
  };
}

export function toMealInput({ mealTypeId, items, ...rest }: MealFormValues): MealInput {
  return {
    ...rest,
    mealTypeId: mealTypeId ?? UNSELECTED_MEAL_TYPE,
    items: items.map(toItemQuantity),
  };
}
