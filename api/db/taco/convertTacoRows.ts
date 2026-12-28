import parseTacoRow, { DiscardedFood, TacoCell, TacoFood } from "./parseTacoRow";

export default function convertTacoRows(rows: TacoCell[][]): {
  foods: TacoFood[];
  discarded: DiscardedFood[];
} {
  const foods: TacoFood[] = [];
  const discarded: DiscardedFood[] = [];
  let group: string | undefined;
  for (const row of rows) {
    if (isGroupTitle(row)) group = String(row[0]);
    if (!isFood(row)) continue;
    if (group === undefined) throw new Error(`Food ${String(row[0])} has no group`);
    const parsed = parseTacoRow(row, group);
    if (parsed.food) foods.push(parsed.food);
    else discarded.push(parsed.discarded);
  }
  return { foods, discarded };
}

function isGroupTitle([title, ...others]: TacoCell[]): boolean {
  return typeof title === "string" && others.every((cell) => cell === null);
}

function isFood([code]: TacoCell[]): boolean {
  return typeof code === "number";
}
