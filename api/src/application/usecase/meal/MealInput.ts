import { InputMealItem } from "../../service/buildMealItems";

export type MealInput = {
  mealTypeId: number;
  description?: string;
  date: string;
  items: InputMealItem[];
};
