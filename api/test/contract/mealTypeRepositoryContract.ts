import MealTypeRepository from "../../src/application/repository/MealTypeRepository";
import MealType from "../../src/domain/entity/MealType";
import {
  MealTypeAlreadyRegisteredError,
  MealTypeInUseError,
} from "../../src/domain/error/DomainError";
import { SYSTEM_MEAL_TYPE_NAMES } from "../doubles/systemMealTypes";

export type MealTypeRepositoryHarness = {
  repository: MealTypeRepository;
  createUser(): Promise<number>;
  createUserMealType(userId: number, name: string): Promise<MealType>;
  markAsUsedInMeal(mealTypeId: number, userId: number): Promise<void>;
  dispose(): Promise<void>;
};

const UNKNOWN_MEAL_TYPE_ID = 2_000_000_000;

export function describeMealTypeRepositoryContract(
  createHarness: () => Promise<MealTypeRepositoryHarness>,
) {
  describe("MealTypeRepository contract", () => {
    let harness: MealTypeRepositoryHarness;
    let repository: MealTypeRepository;
    let ownerId: number;
    let otherUserId: number;

    beforeAll(async () => {
      harness = await createHarness();
      repository = harness.repository;
      ownerId = await harness.createUser();
      otherUserId = await harness.createUser();
    });

    afterAll(async () => {
      await harness.dispose();
    });

    test("Should list the system meal types in the order of the day", async () => {
      const mealTypes = await repository.getVisibleMealTypes(ownerId);

      expect(mealTypes.map((mealType) => mealType.getName())).toEqual(SYSTEM_MEAL_TYPE_NAMES);
      expect(mealTypes.map((mealType) => mealType.getPosition())).toEqual([1, 2, 3, 4, 5, 6]);
      expect(mealTypes.every((mealType) => mealType.isSystem())).toBe(true);
    });

    describe("saving a meal type of the user", () => {
      let userId: number;

      beforeAll(async () => {
        userId = await harness.createUser();
      });

      test("Should save a meal type and find it among the user's meal types", async () => {
        const { mealTypeId } = await repository.saveMealType(MealType.create(userId, "Pós-treino"));

        const found = await repository.getVisibleMealType(userId, mealTypeId);
        expect(found?.getName()).toBe("Pós-treino");
        expect(found?.getUserId()).toBe(userId);
        expect(found?.getPosition()).toBeNull();
        expect((await repository.getVisibleMealTypes(userId)).at(-1)?.getId()).toBe(mealTypeId);
      });

      test.each(["pós-treino", "POS-TREINO"])(
        "Should refuse a name the user already has, ignoring case and accents (%p)",
        async (name) => {
          await expect(repository.saveMealType(MealType.create(userId, name))).rejects.toThrow(
            MealTypeAlreadyRegisteredError,
          );
        },
      );

      test.each(["almoço", "Almoco"])(
        "Should refuse the name of a system meal type, ignoring case and accents (%p)",
        async (name) => {
          await expect(repository.saveMealType(MealType.create(userId, name))).rejects.toThrow(
            MealTypeAlreadyRegisteredError,
          );
        },
      );

      test("Should accept a name that another user already has", async () => {
        const otherUserId = await harness.createUser();
        await repository.saveMealType(MealType.create(otherUserId, "Madrugada"));

        const { mealTypeId } = await repository.saveMealType(MealType.create(userId, "Madrugada"));

        expect((await repository.getVisibleMealType(userId, mealTypeId))?.getName()).toBe(
          "Madrugada",
        );
      });
    });

    describe("renaming a meal type of the user", () => {
      let userId: number;
      let snack: MealType;

      beforeAll(async () => {
        userId = await harness.createUser();
        snack = await harness.createUserMealType(userId, "Lanchinho");
        await harness.createUserMealType(userId, "Pré-treino");
      });

      test("Should rename the meal type, finding it by the new name", async () => {
        const { mealTypeId } = await repository.updateMealType(snack.rename("Merenda"));

        expect(mealTypeId).toBe(snack.getId());
        expect((await repository.getVisibleMealType(userId, mealTypeId))?.getName()).toBe(
          "Merenda",
        );
      });

      test("Should accept the meal type's own name in another case", async () => {
        await repository.updateMealType(snack.rename("MERENDA"));

        expect((await repository.getVisibleMealType(userId, snack.getId()!))?.getName()).toBe(
          "MERENDA",
        );
      });

      test.each(["pre-treino", "almoco"])(
        "Should refuse a name of another visible meal type, ignoring case and accents (%p)",
        async (name) => {
          await expect(repository.updateMealType(snack.rename(name))).rejects.toThrow(
            MealTypeAlreadyRegisteredError,
          );
        },
      );
    });

    describe("deleting a meal type of the user", () => {
      let userId: number;

      beforeAll(async () => {
        userId = await harness.createUser();
      });

      test("Should delete the meal type", async () => {
        const mealType = await harness.createUserMealType(userId, "Descartável");

        await repository.deleteMealType(userId, mealType.getId()!);

        expect(await repository.getVisibleMealType(userId, mealType.getId()!)).toBeNull();
      });

      test("Should not delete a meal type of another user", async () => {
        const othersMealType = await harness.createUserMealType(otherUserId, "Alheia");

        await repository.deleteMealType(userId, othersMealType.getId()!);

        expect(
          await repository.getVisibleMealType(otherUserId, othersMealType.getId()!),
        ).not.toBeNull();
      });

      test("Should tell whether a meal type is used in a meal", async () => {
        const mealType = await harness.createUserMealType(userId, "Usada");
        expect(await repository.isMealTypeInUse(mealType.getId()!)).toBe(false);

        await harness.markAsUsedInMeal(mealType.getId()!, userId);

        expect(await repository.isMealTypeInUse(mealType.getId()!)).toBe(true);
      });

      test("Should refuse to delete a meal type used in a meal, keeping it", async () => {
        const mealType = await harness.createUserMealType(userId, "Em uso");
        await harness.markAsUsedInMeal(mealType.getId()!, userId);

        await expect(repository.deleteMealType(userId, mealType.getId()!)).rejects.toThrow(
          MealTypeInUseError,
        );
        expect(await repository.getVisibleMealType(userId, mealType.getId()!)).not.toBeNull();
      });
    });

    describe("with meal types of users", () => {
      let preWorkout: MealType;
      let othersMealType: MealType;

      beforeAll(async () => {
        preWorkout = await harness.createUserMealType(ownerId, "Pré-treino");
        await harness.createUserMealType(ownerId, "abacate");
        await harness.createUserMealType(ownerId, "Ômega");
        othersMealType = await harness.createUserMealType(otherUserId, "Madrugada");
      });

      test("Should list the user's own meal types after the system ones, ignoring case and accents", async () => {
        const mealTypes = await repository.getVisibleMealTypes(ownerId);

        expect(mealTypes.map((mealType) => mealType.getName())).toEqual([
          ...SYSTEM_MEAL_TYPE_NAMES,
          "abacate",
          "Ômega",
          "Pré-treino",
        ]);
        expect(mealTypes.at(-1)?.getUserId()).toBe(ownerId);
        expect(mealTypes.at(-1)?.getPosition()).toBeNull();
      });

      test("Should find a system meal type by id for any user", async () => {
        const [breakfast] = await repository.getVisibleMealTypes(ownerId);

        const found = await repository.getVisibleMealType(otherUserId, breakfast!.getId()!);

        expect(found?.getName()).toBe("Café da manhã");
        expect(found?.isSystem()).toBe(true);
      });

      test("Should find the user's own meal type by id", async () => {
        const found = await repository.getVisibleMealType(ownerId, preWorkout.getId()!);

        expect(found?.getName()).toBe("Pré-treino");
        expect(found?.getUserId()).toBe(ownerId);
      });

      test("Should not find a meal type of another user", async () => {
        expect(await repository.getVisibleMealType(ownerId, othersMealType.getId()!)).toBeNull();
      });

      test("Should return null for an unknown id", async () => {
        expect(await repository.getVisibleMealType(ownerId, UNKNOWN_MEAL_TYPE_ID)).toBeNull();
      });
    });
  });
}
