import parseTacoRow, { TacoCell } from "../../../db/taco/parseTacoRow";

const GROUP = "Cereais e derivados";

type Cells = Partial<
  Record<"code" | "name" | "calories" | "protein" | "fat" | "carbohydrate" | "fiber", TacoCell>
>;

function row(cells: Cells = {}): TacoCell[] {
  const { code, name, calories, protein, fat, carbohydrate, fiber } = {
    code: 3,
    name: "Arroz, tipo 1, cozido",
    calories: 128.25848566666664,
    protein: 2.5208166666666667,
    fat: 0.22699999999999998,
    carbohydrate: 28.059849999999994,
    fiber: 1.561,
    ...cells,
  };
  const moisture = 69.1;
  const kilojoules = 536.6;
  const cholesterol = "NA";
  return [
    code,
    name,
    moisture,
    calories,
    kilojoules,
    protein,
    fat,
    cholesterol,
    carbohydrate,
    fiber,
  ];
}

describe("parseTacoRow", () => {
  test("Should round the nutrients like the published table", () => {
    expect(parseTacoRow(row(), GROUP)).toEqual({
      food: {
        code: 3,
        name: "Arroz, tipo 1, cozido",
        group: GROUP,
        calories: 128,
        protein: 2.5,
        carbohydrate: 28.1,
        fat: 0.2,
        fiber: 1.6,
      },
    });
  });

  test.each(["Tr", "NA"])("Should take %p as zero", (mark) => {
    const { food } = parseTacoRow(row({ protein: mark, fat: mark, fiber: mark }), GROUP);
    expect(food).toMatchObject({ protein: 0, fat: 0, fiber: 0 });
  });

  test("Should take a carbohydrate slightly below zero, from its calculation by difference, as zero", () => {
    const { food } = parseTacoRow(row({ carbohydrate: -0.045 }), GROUP);
    expect(food?.carbohydrate).toBe(0);
  });

  test.each(["*", null])("Should keep the food with unknown fiber when it is %p", (missing) => {
    expect(parseTacoRow(row({ fiber: missing }), GROUP).food?.fiber).toBeNull();
  });

  test.each([
    ["calories", "*"],
    ["calories", null],
    ["protein", "*"],
    ["carbohydrate", null],
    ["fat", null],
  ] as const)("Should discard a food whose %s is %p", (nutrient, missing) => {
    expect(parseTacoRow(row({ [nutrient]: missing }), GROUP)).toEqual({
      discarded: { code: 3, name: "Arroz, tipo 1, cozido", missing: [nutrient] },
    });
  });

  test("Should refuse a mark it does not know", () => {
    expect(() => parseTacoRow(row({ fat: "?" }), GROUP)).toThrow('Unknown value "?" in food 3');
  });

  test("Should remove extra spaces from the name", () => {
    const { food } = parseTacoRow(row({ name: "  Arroz,  tipo 1, cru " }), GROUP);
    expect(food?.name).toBe("Arroz, tipo 1, cru");
  });

  test.each([
    [265, "Margarina, com óleo interesterificado, com sal (65% de lipídeos)"],
    [274, "Abadejo, filé, congelado, cozido"],
    [474, "Cerveja, pilsen"],
    [540, "Feijoada"],
  ])("Should correct the name of food %i, misspelled in the sheet", (code, name) => {
    expect(parseTacoRow(row({ code, name: "L" }), GROUP).food?.name).toBe(name);
  });
});
