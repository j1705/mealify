import { useMemo } from "react";
import type { ItemQuantity } from "../types/ItemQuantity";
import { sumFiber } from "../utils/fiber";
import { calculateBreakdown, sumTotals } from "../utils/nutrition";
import { useItemsById } from "./useItemsById";

export function useItemQuantities(quantities: ItemQuantity[]) {
  const itemIds = useMemo(() => quantities.map(({ itemId }) => itemId), [quantities]);
  const { itemsById, missingIds, remember } = useItemsById(itemIds);

  const { totals, fiber } = useMemo(() => {
    const breakdown = calculateBreakdown(quantities, itemsById);
    return { totals: sumTotals(breakdown), fiber: sumFiber(breakdown.map((row) => row.fiber)) };
  }, [quantities, itemsById]);

  return { itemsById, missingIds, remember, totals, fiber };
}
