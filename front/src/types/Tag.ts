export type Tag = {
  id: number;
  name: string;
  system: boolean;
  position: number | null;
};

export type MealTag = Pick<Tag, "id" | "name">;
