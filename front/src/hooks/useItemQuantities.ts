import { useMemo } from "react";
import { toItemQuantity, type ItemQuantityDraft } from "../components/items/itemQuantityDraft";
import { sumFiber } from "../utils/fiber";
import { calculateBreakdown, sumTotals } from "../utils/nutrition";
import { useItemsById } from "./useItemsById";

export function useItemQuantities(drafts: ItemQuantityDraft[]) {
  const itemIds = useMemo(() => drafts.map(({ itemId }) => itemId), [drafts]);
  const { itemsById, missingIds, remember } = useItemsById(itemIds);

  const { totals, fiber } = useMemo(() => {
    const breakdown = calculateBreakdown(drafts.map(toItemQuantity), itemsById);
    return { totals: sumTotals(breakdown), fiber: sumFiber(breakdown.map((row) => row.fiber)) };
  }, [drafts, itemsById]);

  return { itemsById, missingIds, remember, totals, fiber };
}
