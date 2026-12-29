import GetRecipeUseCase from "../../../src/application/usecase/recipe/GetRecipe";
import GetRecipesUseCase from "../../../src/application/usecase/recipe/GetRecipes";
import { RecipeNotFoundError } from "../../../src/domain/error/DomainError";
import { OTHER_USER_ID, RecipeSetup, setUpRecipes, UNKNOWN_ID, USER_ID } from "./recipeFixtures";

describe("Reading recipes", () => {
  let setup: RecipeSetup;
  let recipeId: number;
  let sandwichOutput: object;

  beforeEach(async () => {
    setup = await setUpRecipes();
    ({ recipeId } = await setup.createRecipe.execute(USER_ID, setup.sandwich));
    sandwichOutput = {
      id: recipeId,
      name: "Sandwich",
      servings: 2,
      perServing: {
        calories: (300 + 150) / 2,
        macronutrients: { carbohydrate: (58 + 29) / 2, protein: (8 + 4) / 2, fat: (3 + 1.5) / 2 },
        fiber: { amount: 2 / 2, itemsWithoutData: 1 },
      },
      items: [
        { itemId: setup.breadId, name: "Bread", unit: "g", quantity: 100 },
        { itemId: setup.cheeseId, name: "Cheese", unit: "g", quantity: 50 },
      ],
    };
  });

  test("GetRecipe should answer the recipe with the nutrients per serving", async () => {
    const getRecipe = new GetRecipeUseCase(setup.recipeRepository);

    expect(await getRecipe.execute(USER_ID, recipeId)).toEqual(sandwichOutput);
  });

  test("GetRecipe should throw if the recipe does not exist or is of another user", async () => {
    const getRecipe = new GetRecipeUseCase(setup.recipeRepository);

    await expect(getRecipe.execute(USER_ID, UNKNOWN_ID)).rejects.toThrow(RecipeNotFoundError);
    await expect(getRecipe.execute(OTHER_USER_ID, recipeId)).rejects.toThrow(RecipeNotFoundError);
  });

  test("GetRecipes should answer the page with the pagination", async () => {
    const getRecipes = new GetRecipesUseCase(setup.recipeRepository);

    expect(await getRecipes.execute(USER_ID, { page: 1, limit: 10, search: "sand" })).toEqual({
      data: [sandwichOutput],
      pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
    });
  });
});
