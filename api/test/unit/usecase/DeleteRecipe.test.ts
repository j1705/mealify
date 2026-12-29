import DeleteRecipeUseCase from "../../../src/application/usecase/recipe/DeleteRecipe";
import { RecipeNotFoundError } from "../../../src/domain/error/DomainError";
import { OTHER_USER_ID, RecipeSetup, setUpRecipes, UNKNOWN_ID, USER_ID } from "./recipeFixtures";

describe("DeleteRecipeUseCase", () => {
  let setup: RecipeSetup;
  let deleteRecipe: DeleteRecipeUseCase;
  let recipeId: number;

  beforeEach(async () => {
    setup = await setUpRecipes();
    deleteRecipe = new DeleteRecipeUseCase(setup.recipeRepository);
    ({ recipeId } = await setup.createRecipe.execute(USER_ID, setup.sandwich));
  });

  test("Should delete the recipe", async () => {
    expect(await deleteRecipe.execute(USER_ID, recipeId)).toEqual({ message: "Recipe deleted!" });
    expect(await setup.recipeRepository.getRecipeById(USER_ID, recipeId)).toBeNull();
  });

  test("Should throw if the recipe does not exist or is of another user", async () => {
    await expect(deleteRecipe.execute(USER_ID, UNKNOWN_ID)).rejects.toThrow(RecipeNotFoundError);
    await expect(deleteRecipe.execute(OTHER_USER_ID, recipeId)).rejects.toThrow(
      RecipeNotFoundError,
    );
    expect(await setup.recipeRepository.getRecipeById(USER_ID, recipeId)).not.toBeNull();
  });
});
