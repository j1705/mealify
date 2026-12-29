import Item from "../../../src/domain/entity/Item";
import Recipe from "../../../src/domain/entity/Recipe";
import RecipeItem from "../../../src/domain/entity/RecipeItem";
import { ValidationError } from "../../../src/domain/error/DomainError";

const USER_ID = 1;
const CREATED_AT = new Date("2026-12-28T12:00:00Z");

const bread = new Item({
  id: 1,
  name: "Bread",
  unit: "g",
  calories: 300,
  carbohydrate: 58,
  protein: 8,
  fat: 3,
  fiber: 2,
  createdAt: CREATED_AT,
});
const egg = new Item({
  id: 2,
  name: "Egg",
  unit: "unit",
  calories: 72,
  carbohydrate: 0.4,
  protein: 6.3,
  fat: 4.8,
  fiber: null,
  createdAt: CREATED_AT,
});

const eggSandwich = {
  userId: USER_ID,
  name: "Egg sandwich",
  servings: 2,
  items: [RecipeItem.create(bread, 100), RecipeItem.create(egg, 2)],
};

describe("Recipe", () => {
  test("Should create a recipe with its items and quantities", () => {
    const recipe = Recipe.create(eggSandwich, CREATED_AT);

    expect(recipe.getId()).toBeUndefined();
    expect(recipe.getUserId()).toBe(USER_ID);
    expect(recipe.getName()).toBe("Egg sandwich");
    expect(recipe.getServings()).toBe(2);
    expect(recipe.getCreatedAt()).toBe(CREATED_AT);
    expect(recipe.getItems().map((item) => [item.getItemId(), item.getQuantity()])).toEqual([
      [1, 100],
      [2, 2],
    ]);
  });

  test("Should calculate the nutrients of one serving from the items", () => {
    const perServing = Recipe.create(eggSandwich, CREATED_AT).getNutrientsPerServing();

    expect(perServing.calories).toBeCloseTo((300 + 2 * 72) / 2);
    expect(perServing.carbohydrate).toBeCloseTo((58 + 2 * 0.4) / 2);
    expect(perServing.protein).toBeCloseTo((8 + 2 * 6.3) / 2);
    expect(perServing.fat).toBeCloseTo((3 + 2 * 4.8) / 2);
    expect(perServing.fiber).toEqual({ amount: 1, itemsWithoutData: 1 });
  });

  test("Should not know the fiber of a serving when no item has it", () => {
    const recipe = Recipe.create(
      { ...eggSandwich, items: [RecipeItem.create(egg, 1)] },
      CREATED_AT,
    );

    expect(recipe.getNutrientsPerServing().fiber).toEqual({ amount: null, itemsWithoutData: 1 });
  });

  test("Should refuse a recipe without items", () => {
    expect(() => Recipe.create({ ...eggSandwich, items: [] }, CREATED_AT)).toThrow(
      new ValidationError("Recipe must have at least one item"),
    );
  });

  test("Should refuse a repeated item", () => {
    const items = [RecipeItem.create(bread, 50), RecipeItem.create(bread, 30)];

    expect(() => Recipe.create({ ...eggSandwich, items }, CREATED_AT)).toThrow(
      new ValidationError("Recipe must not repeat an item"),
    );
  });

  test.each([0, -1, NaN, Infinity, "2", undefined])("Should refuse %p servings", (servings) => {
    expect(() =>
      Recipe.create({ ...eggSandwich, servings: servings as number }, CREATED_AT),
    ).toThrow(new ValidationError("Invalid servings"));
  });

  test("Should refuse a too short name", () => {
    expect(() => Recipe.create({ ...eggSandwich, name: "Eg" }, CREATED_AT)).toThrow(
      ValidationError,
    );
  });

  test("Should update keeping the id, the owner and the creation date", () => {
    const recipe = new Recipe({ ...eggSandwich, id: 7, createdAt: CREATED_AT });

    const updated = recipe.update({
      name: "Toast",
      servings: 1,
      items: [RecipeItem.create(bread, 50)],
    });

    expect(updated.getId()).toBe(7);
    expect(updated.getUserId()).toBe(USER_ID);
    expect(updated.getCreatedAt()).toBe(CREATED_AT);
    expect(updated.getName()).toBe("Toast");
    expect(updated.getServings()).toBe(1);
    expect(updated.getItems()).toHaveLength(1);
  });

  test("Should refuse to update a recipe that was not persisted", () => {
    expect(() => Recipe.create(eggSandwich, CREATED_AT).update(eggSandwich)).toThrow(
      new ValidationError("Recipe must be persisted before update"),
    );
  });
});

describe("RecipeItem", () => {
  test.each([0, -1, NaN])("Should refuse the quantity %p", (quantity) => {
    expect(() => RecipeItem.create(bread, quantity)).toThrow(ValidationError);
  });

  test("Should refuse an item that was not persisted", () => {
    const unsaved = Item.create(
      { name: "Unsaved", unit: "g", calories: 1, carbohydrate: 0, protein: 0, fat: 0 },
      CREATED_AT,
    );

    expect(() => RecipeItem.create(unsaved, 1)).toThrow(
      new ValidationError("Item must be persisted before use"),
    );
  });
});
