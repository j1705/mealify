import { parseTacoCsv, toTacoCsv } from "../../../db/taco/tacoCsv";
import { TacoFood } from "../../../db/taco/parseTacoRow";

const RICE: TacoFood = {
  code: 3,
  name: "Arroz, tipo 1, cozido",
  group: "Cereais e derivados",
  calories: 128,
  protein: 2.5,
  carbohydrate: 28.1,
  fat: 0.2,
  fiber: 1.6,
};
const STEW: TacoFood = { ...RICE, code: 548, name: 'Sarapatel "caseiro"', fiber: null };

const CSV = `code,name,group,calories,protein,carbohydrate,fat,fiber
3,"Arroz, tipo 1, cozido",Cereais e derivados,128,2.5,28.1,0.2,1.6
548,"Sarapatel ""caseiro""",Cereais e derivados,128,2.5,28.1,0.2,
`;

describe("tacoCsv", () => {
  test("Should write the foods, quoting names with commas and leaving unknown fiber empty", () => {
    expect(toTacoCsv([RICE, STEW])).toBe(CSV);
  });

  test("Should read back what it wrote", () => {
    expect(parseTacoCsv(CSV)).toEqual([RICE, STEW]);
  });

  test("Should refuse a file with other columns", () => {
    expect(() => parseTacoCsv("code,name\n3,Arroz\n")).toThrow("Unexpected TACO columns");
  });
});
