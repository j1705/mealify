import { describeRecipeRepositoryContract } from "../../contract/recipeRepositoryContract";
import ItemRepositoryMemory from "../../doubles/ItemRepositoryMemory";
import RecipeRepositoryMemory from "../../doubles/RecipeRepositoryMemory";

describe("RecipeRepositoryMemory", () => {
  describeRecipeRepositoryContract(async () => {
    const itemRepository = new ItemRepositoryMemory();
    let nextUserId = 1;
    return {
      repository: new RecipeRepositoryMemory(itemRepository),
      itemRepository,
      createUser: async () => nextUserId++,
      dispose: async () => {},
    };
  });
});
