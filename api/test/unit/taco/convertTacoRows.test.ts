import convertTacoRows from "../../../db/taco/convertTacoRows";

const HEADER = [
  "Alimento",
  "Descrição dos alimentos",
  "(%)",
  "(kcal)",
  "(kJ)",
  "(g)",
  "(g)",
  "(mg)",
  "(g)",
  "(g)",
];
const RICE = [1, "Arroz, cozido", 70, 124, 517, 2.6, 1, "NA", 25.8, 2.7];
const MILK = [458, "Leite, integral", "*", "*", "*", "*", "*", "*", "*", "NA"];
const YOGURT = [448, "Iogurte, natural", 90, 51, 215, 4.1, 3, 14, 1.9, "NA"];
const group = (name: string) => [name, null, null, null, null, null, null, null, null, null];

describe("convertTacoRows", () => {
  test("Should give each food the group above it, even after a repeated header", () => {
    const { foods } = convertTacoRows([
      HEADER,
      group("Cereais e derivados"),
      RICE,
      group("Leite e derivados"),
      HEADER,
      YOGURT,
    ]);

    expect(foods.map(({ code, group }) => [code, group])).toEqual([
      [1, "Cereais e derivados"],
      [448, "Leite e derivados"],
    ]);
  });

  test("Should tell the discarded foods apart", () => {
    const { foods, discarded } = convertTacoRows([group("Leite e derivados"), YOGURT, MILK]);

    expect(foods).toHaveLength(1);
    expect(discarded).toEqual([
      {
        code: 458,
        name: "Leite, integral",
        missing: ["calories", "protein", "carbohydrate", "fat"],
      },
    ]);
  });

  test("Should ignore the legend", () => {
    const legend = ["*", "as análises estão sendo reavaliadas", null, null, null];
    expect(convertTacoRows([group("Legenda"), legend])).toEqual({ foods: [], discarded: [] });
  });

  test("Should refuse a food without a group", () => {
    expect(() => convertTacoRows([RICE])).toThrow("Food 1 has no group");
  });
});
