import type { Tag } from "../types/Tag";

const SYSTEM_TAG_POSITION_BY_START_HOUR: [startHour: number, position: number][] = [
  [21, 6],
  [18, 5],
  [15, 4],
  [12, 3],
  [10, 2],
  [0, 1],
];

function positionForHour(hour: number): number | undefined {
  return SYSTEM_TAG_POSITION_BY_START_HOUR.find(([startHour]) => hour >= startHour)?.[1];
}

export function suggestSystemTag(hour: number, tags: Tag[]): Tag | undefined {
  const position = positionForHour(hour);
  return tags.find((tag) => tag.system && tag.position === position);
}
