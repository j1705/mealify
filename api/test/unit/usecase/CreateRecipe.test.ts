import {
  ItemNotFoundError,
  RecipeAlreadyRegisteredError,
  ValidationError,
} from "../../../src/domain/error/DomainError";
import { NOW, RecipeSetup, setUpRecipes, UNKNOWN_ID, USER_ID } from "./recipeFixtures";

describe("CreateRecipeUseCase", () => {
  let setup: RecipeSetup;

  beforeEach(async () => {
    setup = await setUpRecipes();
  });

  const savedRecipes = async () =>
    (await setup.recipeRepository.getRecipes(USER_ID, { page: 1, limit: 10 })).recipes;

  test("Should create a recipe of the user", async () => {
    const output = await setup.createRecipe.execute(USER_ID, setup.sandwich);

    expect(output).toEqual({ message: "Recipe created!", recipeId: expect.any(Number) });
    const recipe = await setup.recipeRepository.getRecipeById(USER_ID, output.recipeId);
    expect(recipe?.getName()).toBe("Sandwich");
    expect(recipe?.getServings()).toBe(2);
    expect(recipe?.getItems()).toHaveLength(2);
    expect(recipe?.getCreatedAt()).toEqual(NOW);
  });

  test("Should throw if an item does not exist, saving nothing", async () => {
    const items = [...setup.sandwich.items, { itemId: UNKNOWN_ID, quantity: 1 }];

    await expect(setup.createRecipe.execute(USER_ID, { ...setup.sandwich, items })).rejects.toThrow(
      ItemNotFoundError,
    );
    expect(await savedRecipes()).toEqual([]);
  });

  test("Should throw if a quantity is not positive", async () => {
    const items = [{ itemId: setup.breadId, quantity: 0 }];

    await expect(setup.createRecipe.execute(USER_ID, { ...setup.sandwich, items })).rejects.toThrow(
      ValidationError,
    );
  });

  test("Should throw if the user already has a recipe with the name", async () => {
    await setup.createRecipe.execute(USER_ID, setup.sandwich);

    await expect(
      setup.createRecipe.execute(USER_ID, { ...setup.sandwich, name: "SANDWICH" }),
    ).rejects.toThrow(RecipeAlreadyRegisteredError);
  });
});
