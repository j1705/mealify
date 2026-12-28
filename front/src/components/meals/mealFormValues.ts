import type { Item } from "../../types/Item";
import type { Meal, MealInput, MealItemInput } from "../../types/Meal";
import { formatDecimal, parseDecimal } from "../../utils/decimal";
import { isValidQuantity, unitBase } from "../../utils/nutrition";

export type MealItemDraft = Omit<MealItemInput, "quantity"> & { quantity: string };

export type MealFormValues = Omit<MealInput, "mealTypeId" | "items"> & {
  mealTypeId: number | null;
  items: MealItemDraft[];
};

const UNREADABLE_QUANTITY = 0;
const UNSELECTED_MEAL_TYPE = 0;

export function toMealFormValues(meal: Meal): MealFormValues {
  return {
    mealTypeId: meal.mealType.id,
    description: meal.description ?? "",
    date: meal.date,
    items: meal.items.map(({ itemId, quantity }) => ({
      itemId,
      quantity: formatDecimal(quantity),
    })),
  };
}

export function toMealItemDraft({ id, unit }: Item): MealItemDraft {
  return { itemId: id, quantity: formatDecimal(unitBase(unit)) };
}

export function toMealItemInput({ itemId, quantity }: MealItemDraft): MealItemInput {
  return { itemId, quantity: parseDecimal(quantity) ?? UNREADABLE_QUANTITY };
}

export function toMealInput({ mealTypeId, items, ...rest }: MealFormValues): MealInput {
  return {
    ...rest,
    mealTypeId: mealTypeId ?? UNSELECTED_MEAL_TYPE,
    items: items.map(toMealItemInput),
  };
}

export function isValidQuantityText(quantity: string): boolean {
  const parsed = parseDecimal(quantity);
  return parsed !== null && isValidQuantity(parsed);
}
