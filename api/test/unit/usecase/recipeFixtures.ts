import CreateRecipeUseCase from "../../../src/application/usecase/recipe/CreateRecipe";
import Item from "../../../src/domain/entity/Item";
import FixedClock from "../../doubles/FixedClock";
import ItemRepositoryMemory from "../../doubles/ItemRepositoryMemory";
import RecipeRepositoryMemory from "../../doubles/RecipeRepositoryMemory";

export const USER_ID = 1;
export const OTHER_USER_ID = 2;
export const UNKNOWN_ID = 999;
export const NOW = new Date("2026-12-28T12:00:00Z");

export async function setUpRecipes() {
  const itemRepository = new ItemRepositoryMemory();
  const recipeRepository = new RecipeRepositoryMemory(itemRepository);
  const createRecipe = new CreateRecipeUseCase(
    recipeRepository,
    itemRepository,
    new FixedClock(NOW),
  );
  const nutrients = { calories: 300, carbohydrate: 58, protein: 8, fat: 3, fiber: 2 };
  const { itemId: breadId } = await itemRepository.saveItem(
    Item.create({ name: "Bread", unit: "g", ...nutrients }, NOW),
  );
  const { itemId: cheeseId } = await itemRepository.saveItem(
    Item.create({ name: "Cheese", unit: "g", ...nutrients, fiber: null }, NOW),
  );
  const sandwich = {
    name: "Sandwich",
    servings: 2,
    items: [
      { itemId: breadId, quantity: 100 },
      { itemId: cheeseId, quantity: 50 },
    ],
  };
  return { itemRepository, recipeRepository, createRecipe, breadId, cheeseId, sandwich };
}

export type RecipeSetup = Awaited<ReturnType<typeof setUpRecipes>>;
