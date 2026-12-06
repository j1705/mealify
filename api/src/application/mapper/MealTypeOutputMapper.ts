import MealType from "../../domain/entity/MealType";

export type MealTypeOutput = {
  id: number;
  name: string;
  system: boolean;
  position: number | null;
};

export function toMealTypeOutput(mealType: MealType): MealTypeOutput {
  return {
    id: mealType.getId()!,
    name: mealType.getName(),
    system: mealType.isSystem(),
    position: mealType.getPosition(),
  };
}
