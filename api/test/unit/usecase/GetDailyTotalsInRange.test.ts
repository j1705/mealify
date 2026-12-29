import MealTypeRepositoryMemory from "../../doubles/MealTypeRepositoryMemory";
import { LUNCH_MEAL_TYPE_ID } from "../../doubles/systemMealTypes";
import GetDailyTotalsInRangeUseCase from "../../../src/application/usecase/meal/GetDailyTotalsInRange";
import CreateMealUseCase from "../../../src/application/usecase/meal/CreateMeal";
import MealRepositoryMemory from "../../doubles/MealRepositoryMemory";
import FixedClock from "../../doubles/FixedClock";
import { createItemReaderWithFood, noRecipes } from "./mealFixtures";

const USER_ID = 1;

describe("GetDailyTotalsInRangeUseCase", () => {
  test("Should answer the meal count and nutrient totals of each day in the range", async () => {
    const mealRepository = new MealRepositoryMemory();
    const { itemReader, riceId, eggId } = createItemReaderWithFood();
    const createMeal = new CreateMealUseCase(
      mealRepository,
      itemReader,
      new MealTypeRepositoryMemory(),
      noRecipes,
      new FixedClock(new Date()),
    );
    await createMeal.execute(USER_ID, {
      date: "2026-12-14",
      mealTypeId: LUNCH_MEAL_TYPE_ID,
      items: [{ itemId: riceId, quantity: 100 }],
    });
    await createMeal.execute(USER_ID, {
      date: "2026-12-16",
      mealTypeId: LUNCH_MEAL_TYPE_ID,
      items: [{ itemId: eggId, quantity: 2 }],
    });

    const output = await new GetDailyTotalsInRangeUseCase(mealRepository).execute(
      USER_ID,
      "2026-12-14",
      "2026-12-16",
    );

    expect(output.map(({ date, mealCount }) => ({ date, mealCount }))).toEqual([
      { date: "2026-12-14", mealCount: 1 },
      { date: "2026-12-15", mealCount: 0 },
      { date: "2026-12-16", mealCount: 1 },
    ]);
    expect(output[0]?.calories).toBeCloseTo(130);
    expect(output[0]?.macronutrients.carbohydrate).toBeCloseTo(28);
    expect(output[1]).toEqual({
      date: "2026-12-15",
      mealCount: 0,
      calories: 0,
      macronutrients: { carbohydrate: 0, protein: 0, fat: 0 },
      fiber: { amount: 0, itemsWithoutData: 0 },
    });
    expect(output[2]?.calories).toBeCloseTo(140);
    expect(output[2]?.macronutrients.protein).toBeCloseTo(12);
  });
});
