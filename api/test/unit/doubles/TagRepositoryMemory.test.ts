import { describeTagRepositoryContract } from "../../contract/tagRepositoryContract";
import TagRepositoryMemory from "../../doubles/TagRepositoryMemory";

describe("TagRepositoryMemory", () => {
  let lastUserId = 0;

  describeTagRepositoryContract(async () => {
    const repository = new TagRepositoryMemory();
    return {
      repository,
      createUser: async () => ++lastUserId,
      createUserTag: async (userId, name) => repository.addUserTag(userId, name),
      markAsUsedInMeal: async (tagId) => repository.markAsUsedInMeal(tagId),
      dispose: async () => {},
    };
  });
});
