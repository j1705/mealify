import MealTypeRepositoryMemory from "../../doubles/MealTypeRepositoryMemory";
import {
  AFTERNOON_SNACK_MEAL_TYPE_ID,
  DINNER_MEAL_TYPE_ID,
  LUNCH_MEAL_TYPE_ID,
} from "../../doubles/systemMealTypes";
import SystemClock from "../../../src/infra/clock/SystemClock";
import CreateMealUseCase from "../../../src/application/usecase/meal/CreateMeal";
import GetMealsUseCase from "../../../src/application/usecase/meal/GetMeals";
import MealRepositoryMemory from "../../doubles/MealRepositoryMemory";
import { createItemRepositoryWithFood, noRecipes } from "./mealFixtures";

const USER_ID = 1;
const OTHER_USER_ID = 2;

describe("GetMealsUseCase", () => {
  let mealRepository: MealRepositoryMemory;
  let getMeals: GetMealsUseCase;

  beforeEach(async () => {
    mealRepository = new MealRepositoryMemory();
    getMeals = new GetMealsUseCase(mealRepository);
    const { itemRepository, riceId, eggId } = await createItemRepositoryWithFood();
    const createMeal = new CreateMealUseCase(
      mealRepository,
      itemRepository,
      new MealTypeRepositoryMemory(),
      noRecipes,
      new SystemClock(),
    );
    await createMeal.execute(USER_ID, {
      date: "2026-11-06",
      mealTypeId: LUNCH_MEAL_TYPE_ID,
      items: [{ itemId: riceId, quantity: 150 }],
    });
    await createMeal.execute(USER_ID, {
      date: "2026-11-06",
      mealTypeId: DINNER_MEAL_TYPE_ID,
      description: "Eggs",
      items: [{ itemId: eggId, quantity: 2 }],
    });
    await createMeal.execute(USER_ID, {
      date: "2026-11-06",
      mealTypeId: AFTERNOON_SNACK_MEAL_TYPE_ID,
      items: [{ itemId: eggId, quantity: 1 }],
    });
    await createMeal.execute(OTHER_USER_ID, {
      date: "2026-11-06",
      mealTypeId: LUNCH_MEAL_TYPE_ID,
      items: [{ itemId: riceId, quantity: 100 }],
    });
  });

  test("Should list only the meals of the user", async () => {
    const output = await getMeals.execute(USER_ID, { page: 1, limit: 20 });

    expect(output.data.map((meal) => meal.mealType.name).sort()).toEqual([
      "Almoço",
      "Jantar",
      "Lanche da tarde",
    ]);
    expect(output.pagination.total).toBe(3);
  });

  test("Should filter by meal type and date, counting only the matches", async () => {
    const output = await getMeals.execute(USER_ID, {
      page: 1,
      limit: 20,
      mealTypeId: DINNER_MEAL_TYPE_ID,
      date: "2026-11-06",
    });

    expect(output.data.map((meal) => meal.mealType.name)).toEqual(["Jantar"]);
    expect(output.pagination.total).toBe(1);
  });

  test("Should return nothing for a day without meals", async () => {
    const output = await getMeals.execute(USER_ID, { page: 1, limit: 20, date: "2026-11-07" });

    expect(output.data).toEqual([]);
  });

  test("Should list meals newest first, with their items", async () => {
    const output = await getMeals.execute(USER_ID, { page: 1, limit: 20 });

    expect(output.data.map((meal) => meal.mealType.name)).toEqual([
      "Lanche da tarde",
      "Jantar",
      "Almoço",
    ]);
    expect(output.data[1]).toEqual({
      recipes: [],
      id: 2,
      mealType: { id: DINNER_MEAL_TYPE_ID, name: "Jantar" },
      description: "Eggs",
      date: "2026-11-06",
      createdAt: expect.any(Date),
      calories: 140,
      macronutrients: { carbohydrate: 1.2, protein: 12, fat: 10 },
      fiber: { amount: null, itemsWithoutData: 1 },
      items: [
        {
          itemId: 2,
          name: "Egg",
          unit: "unit",
          quantity: 2,
          calories: 140,
          macronutrients: { carbohydrate: 1.2, protein: 12, fat: 10 },
          fiber: null,
        },
      ],
    });
    expect(output.data[2]?.description).toBeNull();
    expect(output.pagination).toEqual({ page: 1, limit: 20, total: 3, totalPages: 1 });
  });

  test("Should order by meal date before creation order", async () => {
    const { itemRepository, eggId } = await createItemRepositoryWithFood();
    await new CreateMealUseCase(
      mealRepository,
      itemRepository,
      new MealTypeRepositoryMemory(),
      noRecipes,
      new SystemClock(),
    ).execute(USER_ID, {
      date: "2026-11-01",
      mealTypeId: DINNER_MEAL_TYPE_ID,
      items: [{ itemId: eggId, quantity: 1 }],
    });
    await new CreateMealUseCase(
      mealRepository,
      itemRepository,
      new MealTypeRepositoryMemory(),
      noRecipes,
      new SystemClock(),
    ).execute(USER_ID, {
      date: "2026-11-07",
      mealTypeId: LUNCH_MEAL_TYPE_ID,
      items: [{ itemId: eggId, quantity: 1 }],
    });

    const output = await getMeals.execute(USER_ID, { page: 1, limit: 20 });

    expect(output.data.map((meal) => `${meal.date} ${meal.mealType.name}`)).toEqual([
      "2026-11-07 Almoço",
      "2026-11-06 Lanche da tarde",
      "2026-11-06 Jantar",
      "2026-11-06 Almoço",
      "2026-11-01 Jantar",
    ]);
  });

  test("Should return the requested page", async () => {
    const output = await getMeals.execute(USER_ID, { page: 2, limit: 2 });

    expect(output.data.map((meal) => meal.mealType.name)).toEqual(["Almoço"]);
    expect(output.pagination).toEqual({ page: 2, limit: 2, total: 3, totalPages: 2 });
  });

  test("Should return an empty page beyond the last one", async () => {
    const output = await getMeals.execute(USER_ID, { page: 5, limit: 2 });

    expect(output.data).toEqual([]);
    expect(output.pagination).toEqual({ page: 5, limit: 2, total: 3, totalPages: 2 });
  });

  test("Should return an empty list when there are no meals", async () => {
    const output = await new GetMealsUseCase(new MealRepositoryMemory()).execute(USER_ID, {
      page: 1,
      limit: 20,
    });
    expect(output).toEqual({
      data: [],
      pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
    });
  });
});
