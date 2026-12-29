import { describe, expect, test } from "vitest";
import {
  hasInvalidQuantity,
  itemQuantity,
  itemQuantityText,
  newMealRecipeDraft,
  removeItem,
  toMealRecipeDrafts,
  toMealRecipeInput,
  withItemQuantity,
  withPortions,
  type MealRecipeDraft,
} from "../../src/components/meals/mealRecipeDraft";
import { beanPot } from "../recipeFixtures";

const sandwich = {
  ...beanPot,
  id: 9,
  name: "Sandwich",
  servings: 1,
  items: [
    { itemId: 1, name: "Bread", unit: "g" as const, quantity: 50 },
    { itemId: 2, name: "Cheese", unit: "g" as const, quantity: 30 },
  ],
};

function quantities(draft: MealRecipeDraft) {
  return draft.items.map((item) => itemQuantity(draft, item));
}

describe("meal recipe draft", () => {
  test("starts with one portion of what the recipe makes", () => {
    const draft = newMealRecipeDraft(beanPot, []);

    expect(draft).toMatchObject({
      recipeId: 7,
      name: "Bean pot",
      portions: "1",
      customized: false,
    });
    expect(quantities(draft)).toEqual([150]);
  });

  test("tells the same recipe apart when it is added twice", () => {
    const first = newMealRecipeDraft(sandwich, []);
    const second = newMealRecipeDraft(sandwich, [first]);

    expect(second.key).not.toBe(first.key);
  });

  test("scales the items with the portions, without piling up rounding errors", () => {
    const draft = newMealRecipeDraft(sandwich, []);

    const third = withPortions(draft, "0,33");

    expect(quantities(third)).toEqual([16.5, 9.9]);
    expect(quantities(withPortions(withPortions(third, "0,07"), "1"))).toEqual([50, 30]);
    expect(third.customized).toBe(false);
  });

  test("never rounds a quantity down to zero", () => {
    const pinch = { ...sandwich, items: [{ ...sandwich.items[0]!, quantity: 0.1 }] };

    expect(quantities(withPortions(newMealRecipeDraft(pinch, []), "0,01"))).toEqual([0.01]);
  });

  test("keeps an adjusted quantity when the portions change", () => {
    const adjusted = withItemQuantity(newMealRecipeDraft(sandwich, []), 2, "20");

    expect(adjusted.customized).toBe(true);
    expect(quantities(adjusted)).toEqual([50, 20]);
    expect(quantities(withPortions(adjusted, "2"))).toEqual([100, 40]);
  });

  test("shows a quantity exactly as it is being typed", () => {
    const draft = withItemQuantity(newMealRecipeDraft(sandwich, []), 1, "12,");

    expect(itemQuantityText(draft, draft.items[0]!)).toBe("12,");
    expect(hasInvalidQuantity(draft)).toBe(true);
    expect(hasInvalidQuantity(withItemQuantity(draft, 1, "12,5"))).toBe(false);
  });

  test("removes an item only from the meal, and the whole recipe with the last one", () => {
    const withoutCheese = removeItem(newMealRecipeDraft(sandwich, []), 2);

    expect(withoutCheese?.items.map(({ itemId }) => itemId)).toEqual([1]);
    expect(withoutCheese?.customized).toBe(true);
    expect(removeItem(withoutCheese!, 1)).toBeNull();
  });

  test("goes from the saved meal to the form and back", () => {
    const saved = {
      recipeId: null,
      name: "Sandwich",
      portions: 1.5,
      customized: true,
      calories: 0,
      macronutrients: { protein: 0, carbohydrate: 0, fat: 0 },
      fiber: { amount: null, itemsWithoutData: 0 },
      items: [
        {
          itemId: 1,
          quantity: 70.01,
          name: "Bread",
          unit: "g" as const,
          calories: 0,
          macronutrients: { protein: 0, carbohydrate: 0, fat: 0 },
          fiber: null,
        },
      ],
    };

    const drafts = toMealRecipeDrafts([saved, saved]);

    expect(new Set(drafts.map(({ key }) => key)).size).toBe(2);
    expect(drafts.map(toMealRecipeInput)[0]).toEqual({
      recipeId: null,
      name: "Sandwich",
      portions: 1.5,
      customized: true,
      items: [{ itemId: 1, quantity: 70.01 }],
    });
  });
});
