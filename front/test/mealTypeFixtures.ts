import type { MealType } from "../src/types/MealType";

const systemMealType = (id: number, name: string): MealType => ({
  id,
  name,
  system: true,
  position: id,
});

export const breakfastMealType = systemMealType(1, "Café da manhã");
export const morningSnackMealType = systemMealType(2, "Lanche da manhã");
export const lunchMealType = systemMealType(3, "Almoço");
export const afternoonSnackMealType = systemMealType(4, "Lanche da tarde");
export const dinnerMealType = systemMealType(5, "Jantar");
export const supperMealType = systemMealType(6, "Ceia");
export const preWorkoutMealType: MealType = {
  id: 10,
  name: "Pré-treino",
  system: false,
  position: null,
};

export const visibleMealTypes: MealType[] = [
  breakfastMealType,
  morningSnackMealType,
  lunchMealType,
  afternoonSnackMealType,
  dinnerMealType,
  supperMealType,
  preWorkoutMealType,
];
