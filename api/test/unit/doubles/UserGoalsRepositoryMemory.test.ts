import { describeUserGoalsRepositoryContract } from "../../contract/userGoalsRepositoryContract";
import UserGoalsRepositoryMemory from "../../doubles/UserGoalsRepositoryMemory";

describe("UserGoalsRepositoryMemory", () => {
  let lastUserId = 0;

  describeUserGoalsRepositoryContract(async () => ({
    repository: new UserGoalsRepositoryMemory(),
    createUser: async () => ++lastUserId,
    dispose: async () => {},
  }));
});
