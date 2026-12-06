import { describeMealTypeRepositoryContract } from "../../contract/mealTypeRepositoryContract";
import MealTypeRepositoryMemory from "../../doubles/MealTypeRepositoryMemory";

describe("MealTypeRepositoryMemory", () => {
  let lastUserId = 0;

  describeMealTypeRepositoryContract(async () => {
    const repository = new MealTypeRepositoryMemory();
    return {
      repository,
      createUser: async () => ++lastUserId,
      createUserMealType: async (userId, name) => repository.addUserMealType(userId, name),
      markAsUsedInMeal: async (mealTypeId) => repository.markAsUsedInMeal(mealTypeId),
      dispose: async () => {},
    };
  });
});
