import { useState } from "react";
import table from "../ui/Table.module.css";
import type { MealItem, MealRecipe } from "../../types/Meal";
import { formatFiber } from "../../utils/fiber";
import {
  formatOptionalGrams,
  servingsLabel,
  toMacroTotals,
  unitLabel,
} from "../../utils/nutrition";
import { QuantityRow, QuantityTable } from "../items/QuantityTable";
import RecipeToggle from "./RecipeToggle";

type MealCompositionTableProps = {
  items: MealItem[];
  recipes: MealRecipe[];
};

export default function MealCompositionTable({ items, recipes }: MealCompositionTableProps) {
  return (
    <div className={table.wrap}>
      <QuantityTable>
        {items.map((item) => (
          <MealItemRow key={item.itemId} item={item} />
        ))}
        {recipes.map((recipe, index) => (
          <MealRecipeRows key={index} recipe={recipe} />
        ))}
      </QuantityTable>
    </div>
  );
}

function MealItemRow({ item, nested }: { item: MealItem; nested?: boolean }) {
  return (
    <QuantityRow
      nested={nested}
      name={item.name}
      quantity={`${item.quantity} ${unitLabel(item.unit)}`}
      totals={toMacroTotals(item)}
      fiber={formatOptionalGrams(item.fiber)}
    />
  );
}

function MealRecipeRows({ recipe }: { recipe: MealRecipe }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <QuantityRow
        name={
          <RecipeToggle
            name={recipe.name}
            itemCount={recipe.items.length}
            customized={recipe.customized}
            open={open}
            onToggle={() => setOpen(!open)}
          />
        }
        quantity={servingsLabel(recipe.portions)}
        totals={toMacroTotals(recipe)}
        fiber={formatFiber(recipe.fiber)}
      />
      {open && recipe.items.map((item) => <MealItemRow key={item.itemId} item={item} nested />)}
    </>
  );
}
