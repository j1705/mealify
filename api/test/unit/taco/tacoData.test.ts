import { readFileSync } from "node:fs";
import { TACO_CSV_PATH, parseTacoCsv } from "../../../db/taco/tacoCsv";
import Item from "../../../src/domain/entity/Item";

const foods = parseTacoCsv(readFileSync(TACO_CSV_PATH, "utf8"));

describe("TACO data", () => {
  test("Should have the 592 foods with complete data, out of the 597 of the table", () => {
    expect(foods).toHaveLength(592);
  });

  test("Should have only valid items", () => {
    for (const food of foods) {
      expect(() => Item.create({ ...food, unit: "g" }, new Date())).not.toThrow();
    }
  });

  test("Should not repeat codes", () => {
    expect(new Set(foods.map(({ code }) => code)).size).toBe(foods.length);
  });

  test("Should not repeat names, ignoring case", () => {
    expect(new Set(foods.map(({ name }) => name.toLowerCase())).size).toBe(foods.length);
  });

  test("Should keep the published values", () => {
    expect(foods.find(({ code }) => code === 540)).toEqual({
      code: 540,
      name: "Feijoada",
      group: "Alimentos preparados",
      calories: 117,
      protein: 8.7,
      carbohydrate: 11.6,
      fat: 6.5,
      fiber: 5.1,
    });
  });
});
