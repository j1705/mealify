export type Goals = {
  calories: number | null;
  protein: number | null;
  carbohydrate: number | null;
  fat: number | null;
  fiber: number | null;
};

export type GoalKind = keyof Goals;
