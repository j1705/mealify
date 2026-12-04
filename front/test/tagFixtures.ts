import type { Tag } from "../src/types/Tag";

const systemTag = (id: number, name: string): Tag => ({ id, name, system: true, position: id });

export const breakfastTag = systemTag(1, "Café da manhã");
export const morningSnackTag = systemTag(2, "Lanche da manhã");
export const lunchTag = systemTag(3, "Almoço");
export const afternoonSnackTag = systemTag(4, "Lanche da tarde");
export const dinnerTag = systemTag(5, "Jantar");
export const supperTag = systemTag(6, "Ceia");
export const preWorkoutTag: Tag = { id: 10, name: "Pré-treino", system: false, position: null };

export const visibleTags: Tag[] = [
  breakfastTag,
  morningSnackTag,
  lunchTag,
  afternoonSnackTag,
  dinnerTag,
  supperTag,
  preWorkoutTag,
];
