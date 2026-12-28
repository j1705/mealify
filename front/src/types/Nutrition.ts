export type Unit = "g" | "ml" | "unit";

export type Macronutrients = {
  carbohydrate: number;
  protein: number;
  fat: number;
};

export type FiberTotal = {
  amount: number | null;
  itemsWithoutData: number;
};
