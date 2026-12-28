import { join } from "node:path";
import { TacoFood } from "./parseTacoRow";

export const TACO_CSV_PATH = join(__dirname, "..", "data", "taco.csv");

const COLUMNS = [
  "code",
  "name",
  "group",
  "calories",
  "protein",
  "carbohydrate",
  "fat",
  "fiber",
] as const satisfies (keyof TacoFood)[];

const HEADER = COLUMNS.join(",");
const FIELD = /("(?:[^"]|"")*"|[^,]*)(?:,|$)/y;

export function toTacoCsv(foods: TacoFood[]): string {
  const lines = foods.map((food) => COLUMNS.map((column) => toField(food[column])).join(","));
  return [HEADER, ...lines, ""].join("\n");
}

export function parseTacoCsv(csv: string): TacoFood[] {
  const [header, ...lines] = csv.trimEnd().split("\n");
  if (header !== HEADER) throw new Error(`Unexpected TACO columns: ${header}`);
  return lines.map(parseLine);
}

function parseLine(line: string): TacoFood {
  const fields = splitFields(line);
  const textOf = (column: keyof TacoFood) => fields[COLUMNS.indexOf(column)]!;
  const numberOf = (column: keyof TacoFood) => Number(textOf(column));
  return {
    code: numberOf("code"),
    name: textOf("name"),
    group: textOf("group"),
    calories: numberOf("calories"),
    protein: numberOf("protein"),
    carbohydrate: numberOf("carbohydrate"),
    fat: numberOf("fat"),
    fiber: textOf("fiber") === "" ? null : numberOf("fiber"),
  };
}

function toField(value: string | number | null): string {
  const text = String(value ?? "");
  return /[",]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function splitFields(line: string): string[] {
  const field = new RegExp(FIELD);
  const fields = COLUMNS.map(() => field.exec(line)?.[1]);
  if (fields.includes(undefined) || field.lastIndex !== line.length)
    throw new Error(`Invalid TACO line: ${line}`);
  return fields.map((text) => unquoted(text!));
}

function unquoted(text: string): string {
  return text.startsWith('"') ? text.slice(1, -1).replaceAll('""', '"') : text;
}
