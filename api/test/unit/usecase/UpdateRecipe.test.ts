import UpdateRecipeUseCase from "../../../src/application/usecase/recipe/UpdateRecipe";
import { ItemNotFoundError, RecipeNotFoundError } from "../../../src/domain/error/DomainError";
import { OTHER_USER_ID, RecipeSetup, setUpRecipes, UNKNOWN_ID, USER_ID } from "./recipeFixtures";

describe("UpdateRecipeUseCase", () => {
  let setup: RecipeSetup;
  let updateRecipe: UpdateRecipeUseCase;
  let recipeId: number;

  beforeEach(async () => {
    setup = await setUpRecipes();
    updateRecipe = new UpdateRecipeUseCase(setup.recipeRepository, setup.itemRepository);
    ({ recipeId } = await setup.createRecipe.execute(USER_ID, setup.sandwich));
  });

  test("Should replace the name, the servings and the items", async () => {
    const output = await updateRecipe.execute(USER_ID, recipeId, {
      name: "Toast",
      servings: 1,
      items: [{ itemId: setup.breadId, quantity: 80 }],
    });

    expect(output).toEqual({ message: "Recipe updated!", recipeId });
    const recipe = await setup.recipeRepository.getRecipeById(USER_ID, recipeId);
    expect(recipe?.getName()).toBe("Toast");
    expect(recipe?.getServings()).toBe(1);
    expect(recipe?.getItems().map((item) => item.getQuantity())).toEqual([80]);
  });

  test("Should throw if an item does not exist", async () => {
    const items = [{ itemId: UNKNOWN_ID, quantity: 1 }];

    await expect(
      updateRecipe.execute(USER_ID, recipeId, { ...setup.sandwich, items }),
    ).rejects.toThrow(ItemNotFoundError);
  });

  test("Should throw if the recipe does not exist or is of another user", async () => {
    await expect(updateRecipe.execute(USER_ID, UNKNOWN_ID, setup.sandwich)).rejects.toThrow(
      RecipeNotFoundError,
    );
    await expect(updateRecipe.execute(OTHER_USER_ID, recipeId, setup.sandwich)).rejects.toThrow(
      RecipeNotFoundError,
    );
  });
});
