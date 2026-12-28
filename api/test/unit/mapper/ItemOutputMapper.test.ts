import { toItemOutput } from "../../../src/application/mapper/ItemOutputMapper";
import Item from "../../../src/domain/entity/Item";

describe("toItemOutput", () => {
  const egg = {
    id: 7,
    name: "Egg",
    unit: "unit",
    calories: 70,
    carbohydrate: 0.6,
    protein: 6,
    fat: 5,
    createdAt: new Date("2026-11-01T00:00:00Z"),
  };

  test("Should group the macronutrients, like the meal outputs", () => {
    const item = new Item({ ...egg, fiber: 0 });

    expect(toItemOutput(item)).toEqual({
      id: 7,
      name: "Egg",
      unit: "unit",
      calories: 70,
      macronutrients: { carbohydrate: 0.6, protein: 6, fat: 5 },
      fiber: 0,
    });
  });

  test("Should output unknown fiber as null", () => {
    expect(toItemOutput(new Item(egg)).fiber).toBeNull();
  });
});
