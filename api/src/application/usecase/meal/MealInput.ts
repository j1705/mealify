import { MealContentsInput } from "../../service/buildMealContents";

export type { MealRecipeInput } from "../../service/buildMealContents";

export type MealInput = MealContentsInput & {
  mealTypeId: number;
  description?: string;
  date: string;
};
