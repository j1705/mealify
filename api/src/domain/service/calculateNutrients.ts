import Item from "../entity/Item";
import { MacronutrientsValues } from "../vo/Macronutrients";

export type Nutrients = MacronutrientsValues & { calories: number };
export type ItemNutrients = Nutrients & { fiber: number | null };

export default function calculateNutrients(item: Item, quantity: number): ItemNutrients {
  const proportion = quantity / item.getUnitBase();
  const { carbohydrate, protein, fat } = item.getMacronutrients();
  const fiber = item.getFiber();
  return {
    calories: item.getCalories() * proportion,
    carbohydrate: carbohydrate * proportion,
    protein: protein * proportion,
    fat: fat * proportion,
    fiber: fiber === null ? null : fiber * proportion,
  };
}
