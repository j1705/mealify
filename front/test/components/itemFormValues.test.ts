import { describe, expect, test } from "vitest";
import {
  EMPTY_ITEM_FORM_VALUES,
  toItemFormValues,
  toItemInput,
} from "../../src/components/items/itemFormValues";

describe("item form values", () => {
  test("start with every nutrient empty", () => {
    expect(EMPTY_ITEM_FORM_VALUES).toEqual({
      name: "",
      unit: "g",
      calories: "",
      protein: "",
      carbohydrate: "",
      fat: "",
      fiber: "",
    });
  });

  test("show a saved item's nutrients rounded to 2 decimal places", () => {
    const values = toItemFormValues({
      id: 1,
      name: "Rice",
      unit: "g",
      calories: 130,
      macronutrients: { protein: 2.666, carbohydrate: 28.1, fat: 0 },
      fiber: 1.555,
    });

    expect(values).toEqual({
      name: "Rice",
      unit: "g",
      calories: "130",
      protein: "2.67",
      carbohydrate: "28.1",
      fat: "0",
      fiber: "1.56",
    });
  });

  test("leave unknown fiber empty, but show a known zero", () => {
    const rice = {
      id: 1,
      name: "Rice",
      unit: "g" as const,
      calories: 130,
      macronutrients: { protein: 2.6, carbohydrate: 28.1, fat: 0 },
    };

    expect(toItemFormValues({ ...rice, fiber: null }).fiber).toBe("");
    expect(toItemFormValues({ ...rice, fiber: 0 }).fiber).toBe("0");
  });

  test("turn empty fiber into unknown, not into zero", () => {
    const values = { ...EMPTY_ITEM_FORM_VALUES, name: "Rice" };

    expect(toItemInput(values).fiber).toBeNull();
    expect(toItemInput({ ...values, fiber: "0" }).fiber).toBe(0);
  });

  test("turn nutrients typed with comma or dot into numbers", () => {
    expect(
      toItemInput({
        name: "Rice",
        unit: "ml",
        calories: "130",
        protein: "2,5",
        carbohydrate: "28.15",
        fat: "0",
        fiber: "1,6",
      }),
    ).toEqual({
      name: "Rice",
      unit: "ml",
      calories: 130,
      protein: 2.5,
      carbohydrate: 28.15,
      fat: 0,
      fiber: 1.6,
    });
  });
});
