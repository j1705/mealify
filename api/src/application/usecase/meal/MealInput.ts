import { InputMealItem } from "../../service/buildMealItems";

export type MealInput = {
  tagId: number;
  description?: string;
  date: string;
  items: InputMealItem[];
};
