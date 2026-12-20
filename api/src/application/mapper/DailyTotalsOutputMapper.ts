import { DailyTotals } from "../repository/MealRepository";
import { NutrientsOutput } from "./NutrientsOutput";

export type DailyTotalsOutput = NutrientsOutput & { date: string; mealCount: number };

export function toDailyTotalsOutput(
  date: string,
  { mealCount, calories, carbohydrate, protein, fat }: DailyTotals,
): DailyTotalsOutput {
  return { date, mealCount, calories, macronutrients: { carbohydrate, protein, fat } };
}
