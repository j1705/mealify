import { useState } from "react";
import type { Item } from "../../types/Item";
import { formatFiber, sumFiber } from "../../utils/fiber";
import {
  calculateBreakdown,
  formatOptionalGrams,
  servingsUnit,
  sumTotals,
  unitLabel,
} from "../../utils/nutrition";
import { parseDecimal } from "../../utils/decimal";
import { itemDisplayName } from "../items/itemQuantityDraft";
import { QuantityInput, QuantityRow, RemoveButton } from "../items/QuantityTable";
import {
  hasInvalidQuantity,
  itemQuantitiesOf,
  itemQuantityText,
  removeItem,
  withItemQuantity,
  withPortions,
  type MealRecipeDraft,
} from "./mealRecipeDraft";
import RecipeToggle from "./RecipeToggle";

type MealRecipeEditorRowsProps = {
  recipe: MealRecipeDraft;
  itemsById: Map<number, Item>;
  missingIds: Set<number>;
  highlightInvalid: boolean;
  onChange: (recipe: MealRecipeDraft) => void;
  onRemove: () => void;
};

export default function MealRecipeEditorRows({
  recipe,
  itemsById,
  missingIds,
  highlightInvalid,
  onChange,
  onRemove,
}: MealRecipeEditorRowsProps) {
  const [openedByUser, setOpenedByUser] = useState(false);
  const open = openedByUser || (highlightInvalid && hasInvalidQuantity(recipe));
  const breakdown = calculateBreakdown(itemQuantitiesOf(recipe), itemsById);

  function handleRemoveItem(itemId: number) {
    const remaining = removeItem(recipe, itemId);
    if (remaining) onChange(remaining);
    else onRemove();
  }

  return (
    <>
      <QuantityRow
        name={
          <RecipeToggle
            name={recipe.name}
            itemCount={recipe.items.length}
            customized={recipe.customized}
            open={open}
            onToggle={() => setOpenedByUser(!open)}
          />
        }
        quantity={
          <QuantityInput
            label={`Porções de ${recipe.name}`}
            text={recipe.portions}
            unit={servingsUnit(parseDecimal(recipe.portions) ?? 0)}
            highlightInvalid={highlightInvalid}
            onChange={(portions) => onChange(withPortions(recipe, portions))}
          />
        }
        totals={sumTotals(breakdown)}
        fiber={formatFiber(sumFiber(breakdown.map((row) => row.fiber)))}
        actions={<RemoveButton label={recipe.name} onClick={onRemove} />}
      />
      {open &&
        breakdown.map((row, index) => {
          const name = itemDisplayName(row.itemId, row.item, missingIds);
          return (
            <QuantityRow
              key={row.itemId}
              nested
              name={name}
              quantity={
                <QuantityInput
                  label={`Quantidade de ${name} em ${recipe.name}`}
                  text={itemQuantityText(recipe, recipe.items[index])}
                  unit={row.item ? unitLabel(row.item.unit) : ""}
                  highlightInvalid={highlightInvalid}
                  onChange={(text) => onChange(withItemQuantity(recipe, row.itemId, text))}
                />
              }
              totals={row}
              fiber={formatOptionalGrams(row.fiber)}
              actions={
                <RemoveButton
                  label={`${name} de ${recipe.name}`}
                  onClick={() => handleRemoveItem(row.itemId)}
                />
              }
            />
          );
        })}
    </>
  );
}
