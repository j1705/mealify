import UserGoalsRepository from "../../src/application/repository/UserGoalsRepository";
import UserGoals from "../../src/domain/entity/UserGoals";

export type UserGoalsRepositoryHarness = {
  repository: UserGoalsRepository;
  createUser(): Promise<number>;
  dispose(): Promise<void>;
};

export function describeUserGoalsRepositoryContract(
  createHarness: () => Promise<UserGoalsRepositoryHarness>,
) {
  describe("UserGoalsRepository contract", () => {
    let harness: UserGoalsRepositoryHarness;
    let repository: UserGoalsRepository;

    beforeAll(async () => {
      harness = await createHarness();
      repository = harness.repository;
    });

    afterAll(async () => {
      await harness.dispose();
    });

    test("Should find no goals for a user who never set them", async () => {
      const userId = await harness.createUser();

      expect(await repository.getByUserId(userId)).toBeNull();
    });

    test("Should save the goals of a user and find them", async () => {
      const userId = await harness.createUser();

      await repository.save(
        new UserGoals(userId, { calories: 2000, protein: 97.5, carbohydrate: 250, fat: null }),
      );

      const goals = await repository.getByUserId(userId);
      expect(goals?.getUserId()).toBe(userId);
      expect(goals?.getGoals()).toEqual({
        calories: 2000,
        protein: 97.5,
        carbohydrate: 250,
        fat: null,
      });
    });

    test("Should replace the goals a user had", async () => {
      const userId = await harness.createUser();
      await repository.save(
        new UserGoals(userId, { calories: 2000, protein: 130, carbohydrate: 250, fat: 65 }),
      );

      await repository.save(
        new UserGoals(userId, { calories: null, protein: 140, carbohydrate: null, fat: 70 }),
      );

      expect((await repository.getByUserId(userId))?.getGoals()).toEqual({
        calories: null,
        protein: 140,
        carbohydrate: null,
        fat: 70,
      });
    });

    test("Should keep the goals of each user apart", async () => {
      const userId = await harness.createUser();
      const otherUserId = await harness.createUser();
      await repository.save(
        new UserGoals(userId, { calories: 1800, protein: null, carbohydrate: null, fat: null }),
      );

      await repository.save(
        new UserGoals(otherUserId, {
          calories: 2500,
          protein: null,
          carbohydrate: null,
          fat: null,
        }),
      );

      expect((await repository.getByUserId(userId))?.getGoals().calories).toBe(1800);
      expect((await repository.getByUserId(otherUserId))?.getGoals().calories).toBe(2500);
    });
  });
}
