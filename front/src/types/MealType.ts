export type MealType = {
  id: number;
  name: string;
  system: boolean;
  position: number | null;
};

export type MealTypeSummary = Pick<MealType, "id" | "name">;
