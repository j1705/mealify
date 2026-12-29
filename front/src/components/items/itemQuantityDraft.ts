import type { Item } from "../../types/Item";
import type { ItemQuantity } from "../../types/ItemQuantity";
import { formatDecimal, parseDecimal } from "../../utils/decimal";
import { isValidQuantity, unitBase } from "../../utils/nutrition";

export type ItemQuantityDraft = Omit<ItemQuantity, "quantity"> & { quantity: string };

const UNREADABLE_QUANTITY = 0;

export function newItemQuantityDraft({ id, unit }: Item): ItemQuantityDraft {
  return { itemId: id, quantity: formatDecimal(unitBase(unit)) };
}

export function toItemQuantityDraft({ itemId, quantity }: ItemQuantity): ItemQuantityDraft {
  return { itemId, quantity: formatDecimal(quantity) };
}

export function toItemQuantity({ itemId, quantity }: ItemQuantityDraft): ItemQuantity {
  return { itemId, quantity: parseDecimal(quantity) ?? UNREADABLE_QUANTITY };
}

export function isValidQuantityText(quantity: string): boolean {
  const parsed = parseDecimal(quantity);
  return parsed !== null && isValidQuantity(parsed);
}

export function validateItemQuantities(items: ItemQuantityDraft[]): string | undefined {
  if (items.length === 0) return "Adicione pelo menos um item.";
  if (items.some(({ quantity }) => !isValidQuantityText(quantity)))
    return "A quantidade de cada item deve ser maior que 0.";
  return undefined;
}
