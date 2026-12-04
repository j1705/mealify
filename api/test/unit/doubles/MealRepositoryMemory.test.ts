import Item from "../../../src/domain/entity/Item";
import { describeMealRepositoryContract } from "../../contract/mealRepositoryContract";
import MealRepositoryMemory from "../../doubles/MealRepositoryMemory";
import TagRepositoryMemory from "../../doubles/TagRepositoryMemory";

describe("MealRepositoryMemory", () => {
  let lastUserId = 0;
  const tags = new TagRepositoryMemory();

  describeMealRepositoryContract(async () => ({
    repository: new MealRepositoryMemory(),
    persistedItem: new Item({
      id: 1,
      name: "Rice",
      unit: "g",
      calories: 130,
      carbohydrate: 28,
      protein: 2.7,
      fat: 0.3,
      createdAt: new Date("2026-11-01T00:00:00Z"),
    }),
    lunchTag: tags.systemTagNamed("Almoço"),
    dinnerTag: tags.systemTagNamed("Jantar"),
    createUser: async () => ++lastUserId,
    dispose: async () => {},
  }));
});
