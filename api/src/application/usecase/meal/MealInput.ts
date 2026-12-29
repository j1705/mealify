import { ItemQuantityInput } from "../../service/findItemsWithQuantity";

export type MealInput = {
  mealTypeId: number;
  description?: string;
  date: string;
  items: ItemQuantityInput[];
};
