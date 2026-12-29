import type { ItemQuantity } from "../../types/ItemQuantity";
import type { MealRecipe, MealRecipeInput } from "../../types/Meal";
import type { Recipe } from "../../types/Recipe";
import { formatDecimal, parseDecimal, roundDecimal, SMALLEST_DECIMAL } from "../../utils/decimal";
import { isValidQuantityText } from "../items/itemQuantityDraft";

export type MealRecipeItemDraft = {
  itemId: number;
  quantityPerPortion: number;
  typedQuantity: string | null;
};

export type MealRecipeDraft = {
  key: number;
  recipeId: number | null;
  name: string;
  portions: string;
  customized: boolean;
  items: MealRecipeItemDraft[];
};

const FIRST_KEY = 1;
const ONE_PORTION = 1;

export function newMealRecipeDraft(
  { id, name, servings, items }: Recipe,
  existing: MealRecipeDraft[],
): MealRecipeDraft {
  return {
    key: Math.max(FIRST_KEY - 1, ...existing.map(({ key }) => key)) + 1,
    recipeId: id,
    name,
    portions: formatDecimal(ONE_PORTION),
    customized: false,
    items: itemsPerPortion(items, servings),
  };
}

export function toMealRecipeDrafts(recipes: MealRecipe[]): MealRecipeDraft[] {
  return recipes.map(({ recipeId, name, portions, customized, items }, index) => ({
    key: FIRST_KEY + index,
    recipeId,
    name,
    portions: formatDecimal(portions),
    customized,
    items: itemsPerPortion(items, portions),
  }));
}

export function toMealRecipeInput(draft: MealRecipeDraft): MealRecipeInput {
  return {
    recipeId: draft.recipeId,
    name: draft.name,
    portions: portionsOf(draft),
    customized: draft.customized,
    items: itemQuantitiesOf(draft),
  };
}

export function itemQuantitiesOf(draft: MealRecipeDraft): ItemQuantity[] {
  return draft.items.map((item) => ({ itemId: item.itemId, quantity: itemQuantity(draft, item) }));
}

export function itemQuantity(draft: MealRecipeDraft, item: MealRecipeItemDraft): number {
  if (item.typedQuantity !== null) return parseDecimal(item.typedQuantity) ?? 0;
  const portions = portionsOf(draft);
  if (portions === 0) return 0;
  return Math.max(roundDecimal(item.quantityPerPortion * portions), SMALLEST_DECIMAL);
}

export function itemQuantityText(draft: MealRecipeDraft, item: MealRecipeItemDraft): string {
  return item.typedQuantity ?? formatDecimal(itemQuantity(draft, item));
}

export function withPortions(draft: MealRecipeDraft, portions: string): MealRecipeDraft {
  return {
    ...draft,
    portions,
    items: draft.items.map((item) => ({ ...item, typedQuantity: null })),
  };
}

export function withItemQuantity(
  draft: MealRecipeDraft,
  itemId: number,
  typedQuantity: string,
): MealRecipeDraft {
  const quantity = parseDecimal(typedQuantity);
  const portions = portionsOf(draft) || ONE_PORTION;
  return {
    ...draft,
    customized: true,
    items: draft.items.map((item) =>
      item.itemId === itemId
        ? {
            ...item,
            typedQuantity,
            quantityPerPortion: quantity ? quantity / portions : item.quantityPerPortion,
          }
        : item,
    ),
  };
}

export function removeItem(draft: MealRecipeDraft, itemId: number): MealRecipeDraft | null {
  const items = draft.items.filter((item) => item.itemId !== itemId);
  return items.length === 0 ? null : { ...draft, customized: true, items };
}

export function hasInvalidPortions({ portions }: MealRecipeDraft): boolean {
  return !isValidQuantityText(portions);
}

export function hasInvalidQuantity({ items }: MealRecipeDraft): boolean {
  return items.some(
    ({ typedQuantity }) => typedQuantity !== null && !isValidQuantityText(typedQuantity),
  );
}

function portionsOf({ portions }: MealRecipeDraft): number {
  return parseDecimal(portions) ?? 0;
}

function itemsPerPortion(items: ItemQuantity[], portions: number): MealRecipeItemDraft[] {
  return items.map(({ itemId, quantity }) => ({
    itemId,
    quantityPerPortion: quantity / portions,
    typedQuantity: null,
  }));
}
