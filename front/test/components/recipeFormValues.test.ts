import { describe, expect, test } from "vitest";
import {
  EMPTY_RECIPE_FORM_VALUES,
  perServing,
  toRecipeFormValues,
  toRecipeInput,
} from "../../src/components/recipes/recipeFormValues";
import { beanPot } from "../recipeFixtures";

describe("recipe form values", () => {
  test("start with one serving and no items", () => {
    expect(EMPTY_RECIPE_FORM_VALUES).toEqual({ name: "", servings: "1", items: [] });
  });

  test("show the saved servings and quantities as text", () => {
    expect(toRecipeFormValues(beanPot)).toEqual({
      name: "Bean pot",
      servings: "8",
      items: [{ itemId: 3, quantity: "1200" }],
    });
  });

  test("turn the typed servings and quantities into numbers", () => {
    expect(
      toRecipeInput({
        name: "Bean pot",
        servings: "2,5",
        items: [{ itemId: 3, quantity: "150,5" }],
      }),
    ).toEqual({ name: "Bean pot", servings: 2.5, items: [{ itemId: 3, quantity: 150.5 }] });
  });

  test("divide the totals by the servings", () => {
    const whole = {
      totals: { calories: 800, protein: 40, carbohydrate: 80, fat: 8 },
      fiber: { amount: 16, itemsWithoutData: 1 },
    };

    expect(perServing(whole, 8)).toEqual({
      totals: { calories: 100, protein: 5, carbohydrate: 10, fat: 1 },
      fiber: { amount: 2, itemsWithoutData: 1 },
    });
  });

  test("keep an unknown fiber unknown per serving", () => {
    const whole = {
      totals: { calories: 0, protein: 0, carbohydrate: 0, fat: 0 },
      fiber: { amount: null, itemsWithoutData: 1 },
    };

    expect(perServing(whole, 2).fiber).toEqual({ amount: null, itemsWithoutData: 1 });
  });
});
