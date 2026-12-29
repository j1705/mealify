import { ItemNutrients, Nutrients } from "./calculateNutrients";
import totalFiber, { FiberTotal } from "./totalFiber";

export type TotalNutrients = Nutrients & { fiber: FiberTotal };

export default function totalNutrients(items: ItemNutrients[]): TotalNutrients {
  const total = (nutrient: keyof Nutrients) => items.reduce((sum, item) => sum + item[nutrient], 0);
  return {
    calories: total("calories"),
    carbohydrate: total("carbohydrate"),
    protein: total("protein"),
    fat: total("fat"),
    fiber: totalFiber(items.map((item) => item.fiber)),
  };
}
