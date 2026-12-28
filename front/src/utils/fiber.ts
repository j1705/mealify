import type { FiberTotal } from "../types/Nutrition";
import { formatOptionalGrams, itemCountLabel } from "./nutrition";

export const NO_FIBER: FiberTotal = { amount: 0, itemsWithoutData: 0 };

export function sumFiber(amounts: (number | null)[]): FiberTotal {
  const known = amounts.filter((amount) => amount !== null);
  const isUnknown = amounts.length > 0 && known.length === 0;
  return {
    amount: isUnknown ? null : known.reduce((sum, amount) => sum + amount, 0),
    itemsWithoutData: amounts.length - known.length,
  };
}

function isPartial({ amount, itemsWithoutData }: FiberTotal): boolean {
  return amount !== null && itemsWithoutData > 0;
}

export function formatFiber(fiber: FiberTotal): string {
  const grams = formatOptionalGrams(fiber.amount);
  return isPartial(fiber) ? `≥ ${grams}` : grams;
}

export function describeFiber(fiber: FiberTotal): string {
  if (fiber.amount === null) return "sem informação";
  const grams = formatOptionalGrams(fiber.amount);
  return isPartial(fiber) ? `pelo menos ${grams}` : grams;
}

export function missingFiberHint({ itemsWithoutData }: FiberTotal): string | undefined {
  return itemsWithoutData === 0 ? undefined : `${itemCountLabel(itemsWithoutData)} sem informação`;
}
