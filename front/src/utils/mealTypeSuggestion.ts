import type { MealType } from "../types/MealType";

const SYSTEM_MEAL_TYPE_POSITION_BY_START_HOUR: [startHour: number, position: number][] = [
  [21, 6],
  [18, 5],
  [15, 4],
  [12, 3],
  [10, 2],
  [0, 1],
];

function positionForHour(hour: number): number | undefined {
  return SYSTEM_MEAL_TYPE_POSITION_BY_START_HOUR.find(([startHour]) => hour >= startHour)?.[1];
}

export function suggestSystemMealType(hour: number, mealTypes: MealType[]): MealType | undefined {
  const position = positionForHour(hour);
  return mealTypes.find((mealType) => mealType.system && mealType.position === position);
}
