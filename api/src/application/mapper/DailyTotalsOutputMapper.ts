import { FiberTotal } from "../../domain/service/totalFiber";
import { DailyTotals } from "../repository/MealRepository";
import { NutrientsOutput } from "./NutrientsOutput";

export type DailyTotalsOutput = NutrientsOutput & {
  date: string;
  mealCount: number;
  fiber: FiberTotal;
};

export function toDailyTotalsOutput(
  date: string,
  { mealCount, calories, carbohydrate, protein, fat, fiber }: DailyTotals,
): DailyTotalsOutput {
  return { date, mealCount, calories, macronutrients: { carbohydrate, protein, fat }, fiber };
}
