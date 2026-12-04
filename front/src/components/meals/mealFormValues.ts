import type { Meal, MealInput, MealItemInput } from "../../types/Meal";
import { formatDecimal, parseDecimal } from "../../utils/decimal";
import { isValidQuantity } from "../../utils/nutrition";

export type MealItemDraft = Omit<MealItemInput, "quantity"> & { quantity: string };

export type MealFormValues = Omit<MealInput, "tagId" | "items"> & {
  tagId: number | null;
  items: MealItemDraft[];
};

const UNREADABLE_QUANTITY = 0;
const UNSELECTED_TAG = 0;

export function toMealFormValues(meal: Meal): MealFormValues {
  return {
    tagId: meal.tag.id,
    description: meal.description ?? "",
    date: meal.date,
    items: meal.items.map(({ itemId, quantity }) => ({
      itemId,
      quantity: formatDecimal(quantity),
    })),
  };
}

export function toMealItemInput({ itemId, quantity }: MealItemDraft): MealItemInput {
  return { itemId, quantity: parseDecimal(quantity) ?? UNREADABLE_QUANTITY };
}

export function toMealInput({ tagId, items, ...rest }: MealFormValues): MealInput {
  return { ...rest, tagId: tagId ?? UNSELECTED_TAG, items: items.map(toMealItemInput) };
}

export function isValidQuantityText(quantity: string): boolean {
  const parsed = parseDecimal(quantity);
  return parsed !== null && isValidQuantity(parsed);
}
