export type TacoCell = string | number | boolean | Date | null;

export type TacoFood = {
  code: number;
  name: string;
  group: string;
  calories: number;
  protein: number;
  carbohydrate: number;
  fat: number;
  fiber: number | null;
};

const REQUIRED_NUTRIENTS = ["calories", "protein", "carbohydrate", "fat"] as const;

type RequiredNutrient = (typeof REQUIRED_NUTRIENTS)[number];

export type DiscardedFood = { code: number; name: string; missing: RequiredNutrient[] };

type ParsedRow =
  { food: TacoFood; discarded?: undefined } | { food?: undefined; discarded: DiscardedFood };

const COLUMN = {
  code: 0,
  name: 1,
  calories: 3,
  protein: 5,
  fat: 6,
  carbohydrate: 8,
  fiber: 9,
} as const;

const ZERO_MARKS: unknown[] = ["Tr", "NA"];
const MISSING_MARKS: unknown[] = ["*", null];

const CORRECTED_NAMES = new Map([
  [265, "Margarina, com óleo interesterificado, com sal (65% de lipídeos)"],
  [274, "Abadejo, filé, congelado, cozido"],
  [474, "Cerveja, pilsen"],
  [540, "Feijoada"],
]);

export default function parseTacoRow(row: TacoCell[], group: string): ParsedRow {
  const code = Number(row[COLUMN.code]);
  const name = CORRECTED_NAMES.get(code) ?? withoutExtraSpaces(String(row[COLUMN.name]));
  const amountOf = (nutrient: RequiredNutrient | "fiber") =>
    parseAmount(row[COLUMN[nutrient]] ?? null, code);

  const calories = amountOf("calories");
  const protein = amountOf("protein");
  const carbohydrate = amountOf("carbohydrate");
  const fat = amountOf("fat");
  if (calories === null || protein === null || carbohydrate === null || fat === null) {
    const missing = REQUIRED_NUTRIENTS.filter((nutrient) => amountOf(nutrient) === null);
    return { discarded: { code, name, missing } };
  }

  const fiber = amountOf("fiber");
  return {
    food: {
      code,
      name,
      group,
      calories: Math.round(calories),
      protein: toOneDecimal(protein),
      carbohydrate: toOneDecimal(carbohydrate),
      fat: toOneDecimal(fat),
      fiber: fiber === null ? null : toOneDecimal(fiber),
    },
  };
}

function parseAmount(cell: TacoCell, code: number): number | null {
  if (typeof cell === "number") return cell;
  if (ZERO_MARKS.includes(cell)) return 0;
  if (MISSING_MARKS.includes(cell)) return null;
  throw new Error(`Unknown value "${String(cell)}" in food ${code}`);
}

function toOneDecimal(amount: number): number {
  const rounded = Math.round(amount * 10) / 10;
  return withoutNegativeZero(rounded);
}

function withoutNegativeZero(amount: number): number {
  return amount + 0;
}

function withoutExtraSpaces(text: string): string {
  return text.trim().replace(/\s+/g, " ");
}
