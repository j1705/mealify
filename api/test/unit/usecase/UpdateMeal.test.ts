import MealTypeRepositoryMemory from "../../doubles/MealTypeRepositoryMemory";
import { DINNER_MEAL_TYPE_ID, LUNCH_MEAL_TYPE_ID } from "../../doubles/systemMealTypes";
import SystemClock from "../../../src/infra/clock/SystemClock";
import CreateMealUseCase from "../../../src/application/usecase/meal/CreateMeal";
import UpdateMealUseCase from "../../../src/application/usecase/meal/UpdateMeal";
import {
  ItemNotFoundError,
  MealNotFoundError,
  MealTypeNotFoundError,
} from "../../../src/domain/error/DomainError";
import MealRepositoryMemory from "../../doubles/MealRepositoryMemory";
import { createItemReaderWithFood, noRecipes } from "./mealFixtures";

const USER_ID = 1;
const OTHER_USER_ID = 2;

describe("UpdateMealUseCase", () => {
  let mealRepository: MealRepositoryMemory;
  let mealTypeRepository: MealTypeRepositoryMemory;
  let createMeal: CreateMealUseCase;
  let updateMeal: UpdateMealUseCase;
  let riceId: number;
  let eggId: number;
  let lunchId: number;

  beforeEach(async () => {
    mealRepository = new MealRepositoryMemory();
    const fixtures = createItemReaderWithFood();
    ({ riceId, eggId } = fixtures);
    mealTypeRepository = new MealTypeRepositoryMemory();
    createMeal = new CreateMealUseCase(
      mealRepository,
      fixtures.itemReader,
      mealTypeRepository,
      noRecipes,
      new SystemClock(),
    );
    updateMeal = new UpdateMealUseCase(
      mealRepository,
      fixtures.itemReader,
      mealTypeRepository,
      noRecipes,
    );
    ({ mealId: lunchId } = await createMeal.execute(USER_ID, {
      date: "2026-11-06",
      mealTypeId: LUNCH_MEAL_TYPE_ID,
      items: [{ itemId: riceId, quantity: 100 }],
    }));
  });

  test("Should replace the items and recalculate the totals", async () => {
    const output = await updateMeal.execute(USER_ID, lunchId, {
      date: "2026-11-06",
      mealTypeId: LUNCH_MEAL_TYPE_ID,
      description: "Rice and eggs",
      items: [
        { itemId: riceId, quantity: 150 },
        { itemId: eggId, quantity: 2 },
      ],
    });

    expect(output.message).toBe("Meal updated!");
    expect(output.mealId).toBe(lunchId);
    expect(output.calories).toBeCloseTo(335);
    expect(output.macronutrients.carbohydrate).toBeCloseTo(43.2);
    expect(output.macronutrients.protein).toBeCloseTo(16.05);
    expect(output.macronutrients.fat).toBeCloseTo(10.45);
    expect(output.items).toHaveLength(2);
    expect(output.items[1]).toMatchObject({ itemId: eggId, quantity: 2, calories: 140 });

    const saved = await mealRepository.getMealById(USER_ID, lunchId);
    expect(saved?.getDescription()).toBe("Rice and eggs");
    expect(saved?.getItems()).toHaveLength(2);
  });

  test("Should change the meal date and keep the original creation timestamp", async () => {
    const before = (await mealRepository.getMealById(USER_ID, lunchId))!.getCreatedAt();

    await updateMeal.execute(USER_ID, lunchId, {
      date: "2026-11-01",
      mealTypeId: LUNCH_MEAL_TYPE_ID,
      items: [{ itemId: eggId, quantity: 1 }],
    });

    const saved = await mealRepository.getMealById(USER_ID, lunchId);
    expect(saved?.getDate()).toBe("2026-11-01");
    expect(saved?.getCreatedAt()).toBe(before);
  });

  test("Should change the meal type of the meal", async () => {
    await updateMeal.execute(USER_ID, lunchId, {
      date: "2026-11-06",
      mealTypeId: DINNER_MEAL_TYPE_ID,
      items: [{ itemId: riceId, quantity: 100 }],
    });

    expect((await mealRepository.getMealById(USER_ID, lunchId))?.getMealType()).toEqual({
      id: DINNER_MEAL_TYPE_ID,
      name: "Jantar",
    });
  });

  test("Should throw if the meal type is not visible to the user and keep the meal unchanged", async () => {
    const othersMealType = mealTypeRepository.addUserMealType(OTHER_USER_ID, "Madrugada");

    await expect(
      updateMeal.execute(USER_ID, lunchId, {
        date: "2026-11-06",
        mealTypeId: othersMealType.getId()!,
        items: [{ itemId: riceId, quantity: 100 }],
      }),
    ).rejects.toThrow(MealTypeNotFoundError);
    expect((await mealRepository.getMealById(USER_ID, lunchId))?.getMealType().id).toBe(
      LUNCH_MEAL_TYPE_ID,
    );
  });

  test("Should allow using another meal's meal type", async () => {
    await createMeal.execute(USER_ID, {
      date: "2026-11-06",
      mealTypeId: DINNER_MEAL_TYPE_ID,
      items: [{ itemId: eggId, quantity: 1 }],
    });

    await expect(
      updateMeal.execute(USER_ID, lunchId, {
        date: "2026-11-06",
        mealTypeId: DINNER_MEAL_TYPE_ID,
        items: [{ itemId: riceId, quantity: 50 }],
      }),
    ).resolves.toMatchObject({ mealId: lunchId });
  });

  test("Should throw if the meal does not exist", async () => {
    await expect(
      updateMeal.execute(USER_ID, 999, {
        date: "2026-11-06",
        mealTypeId: LUNCH_MEAL_TYPE_ID,
        items: [{ itemId: riceId, quantity: 50 }],
      }),
    ).rejects.toThrow(MealNotFoundError);
  });

  test("Should throw if an item does not exist and keep the meal unchanged", async () => {
    await expect(
      updateMeal.execute(USER_ID, lunchId, {
        date: "2026-11-06",
        mealTypeId: LUNCH_MEAL_TYPE_ID,
        items: [{ itemId: 999, quantity: 50 }],
      }),
    ).rejects.toThrow(ItemNotFoundError);
    expect((await mealRepository.getMealById(USER_ID, lunchId))?.getCalories()).toBeCloseTo(130);
  });

  test("Should not update a meal of another user", async () => {
    await expect(
      updateMeal.execute(OTHER_USER_ID, lunchId, {
        date: "2026-11-06",
        mealTypeId: DINNER_MEAL_TYPE_ID,
        items: [{ itemId: riceId, quantity: 100 }],
      }),
    ).rejects.toThrow(MealNotFoundError);
    expect((await mealRepository.getMealById(USER_ID, lunchId))?.getMealType().id).toBe(
      LUNCH_MEAL_TYPE_ID,
    );
  });
});
