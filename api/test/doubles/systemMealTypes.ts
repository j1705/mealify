export const SYSTEM_MEAL_TYPE_NAMES = [
  "Café da manhã",
  "Lanche da manhã",
  "Almoço",
  "Lanche da tarde",
  "Jantar",
  "Ceia",
] as const;

export type SystemMealTypeName = (typeof SYSTEM_MEAL_TYPE_NAMES)[number];

export function systemMealTypeId(name: SystemMealTypeName): number {
  return SYSTEM_MEAL_TYPE_NAMES.indexOf(name) + 1;
}

export const LUNCH_MEAL_TYPE_ID = systemMealTypeId("Almoço");
export const AFTERNOON_SNACK_MEAL_TYPE_ID = systemMealTypeId("Lanche da tarde");
export const DINNER_MEAL_TYPE_ID = systemMealTypeId("Jantar");
