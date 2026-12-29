import Item from "../../../src/domain/entity/Item";
import MealItem from "../../../src/domain/entity/MealItem";
import MealRecipe, { MealRecipeProps } from "../../../src/domain/entity/MealRecipe";
import { ValidationError } from "../../../src/domain/error/DomainError";

const bread = new Item({
  id: 1,
  name: "Bread",
  unit: "g",
  calories: 300,
  carbohydrate: 58,
  protein: 8,
  fat: 3,
  fiber: 2,
  createdAt: new Date("2026-12-28T12:00:00Z"),
});

function mealRecipe(overrides: Partial<MealRecipeProps> = {}) {
  return new MealRecipe({
    recipeId: 9,
    name: "Toast",
    portions: 2,
    customized: false,
    items: [MealItem.create(bread, 50), MealItem.create(bread, 100)],
    ...overrides,
  });
}

describe("MealRecipe", () => {
  test("Should keep the name, the portions and the items it was added with", () => {
    const toast = mealRecipe({ customized: true });

    expect(toast.getRecipeId()).toBe(9);
    expect(toast.getName()).toBe("Toast");
    expect(toast.getPortions()).toBe(2);
    expect(toast.isCustomized()).toBe(true);
    expect(toast.getItems().map((item) => item.getQuantity())).toEqual([50, 100]);
  });

  test("Should total its items as they are, without applying the portions again", () => {
    expect(mealRecipe().getNutrients()).toEqual({
      calories: 450,
      carbohydrate: 87,
      protein: 12,
      fat: 4.5,
      fiber: { amount: 3, itemsWithoutData: 0 },
    });
  });

  test("Should outlive the recipe it came from", () => {
    expect(mealRecipe({ recipeId: null }).getRecipeId()).toBeNull();
  });

  test.each([
    [{ items: [] }, "Meal recipe must have at least one item"],
    [{ portions: 0 }, "Invalid portions"],
    [{ name: "To" }, "Name must be at least 3 characters long."],
  ])("Should refuse %p", (overrides, message) => {
    expect(() => mealRecipe(overrides)).toThrow(new ValidationError(message));
  });
});
