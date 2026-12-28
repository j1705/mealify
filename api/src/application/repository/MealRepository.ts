import Meal from "../../domain/entity/Meal";
import { Nutrients } from "../../domain/service/calculateNutrients";
import { FiberTotal } from "../../domain/service/totalFiber";
import { MealListQuery } from "../query/MealListQuery";

export type DailyTotals = Nutrients & { mealCount: number; fiber: FiberTotal };
export type DatedDailyTotals = DailyTotals & { date: string };

export default interface MealRepository {
  saveMeal(meal: Meal): Promise<{ mealId: number }>;
  getMealById(userId: number, mealId: number): Promise<Meal | null>;
  getMeals(userId: number, query: MealListQuery): Promise<{ meals: Meal[]; total: number }>;
  getDailyTotals(userId: number, date: string): Promise<DailyTotals>;
  getDailyTotalsInRange(userId: number, from: string, to: string): Promise<DatedDailyTotals[]>;
  updateMeal(meal: Meal): Promise<{ mealId: number }>;
  deleteMeal(userId: number, mealId: number): Promise<void>;
}
