export const SYSTEM_TAG_NAMES = [
  "Café da manhã",
  "Lanche da manhã",
  "Almoço",
  "Lanche da tarde",
  "Jantar",
  "Ceia",
] as const;

export type SystemTagName = (typeof SYSTEM_TAG_NAMES)[number];

export function systemTagId(name: SystemTagName): number {
  return SYSTEM_TAG_NAMES.indexOf(name) + 1;
}

export const LUNCH_TAG_ID = systemTagId("Almoço");
export const AFTERNOON_SNACK_TAG_ID = systemTagId("Lanche da tarde");
export const DINNER_TAG_ID = systemTagId("Jantar");
