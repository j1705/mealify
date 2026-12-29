import MealTypeRepositoryMemory from "../../doubles/MealTypeRepositoryMemory";
import { DINNER_MEAL_TYPE_ID, LUNCH_MEAL_TYPE_ID } from "../../doubles/systemMealTypes";
import GetDailyTotalsUseCase from "../../../src/application/usecase/meal/GetDailyTotals";
import CreateMealUseCase from "../../../src/application/usecase/meal/CreateMeal";
import MealRepositoryMemory from "../../doubles/MealRepositoryMemory";
import FixedClock from "../../doubles/FixedClock";
import { createItemReaderWithFood, noRecipes } from "./mealFixtures";

const USER_ID = 1;
const OTHER_USER_ID = 2;

describe("GetDailyTotalsUseCase", () => {
  test("Should answer the day's meal count and nutrient totals of the user", async () => {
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
      date: "2026-11-22",
      mealTypeId: LUNCH_MEAL_TYPE_ID,
      items: [{ itemId: riceId, quantity: 100 }],
    });
    await createMeal.execute(USER_ID, {
      date: "2026-11-22",
      mealTypeId: DINNER_MEAL_TYPE_ID,
      items: [{ itemId: eggId, quantity: 2 }],
    });
    await createMeal.execute(OTHER_USER_ID, {
      date: "2026-11-22",
      mealTypeId: LUNCH_MEAL_TYPE_ID,
      items: [{ itemId: riceId, quantity: 500 }],
    });
    await createMeal.execute(USER_ID, {
      date: "2026-11-21",
      mealTypeId: LUNCH_MEAL_TYPE_ID,
      items: [{ itemId: eggId, quantity: 1 }],
    });

    const output = await new GetDailyTotalsUseCase(mealRepository).execute(USER_ID, "2026-11-22");

    expect(output).toMatchObject({ date: "2026-11-22", mealCount: 2 });
    expect(output.calories).toBeCloseTo(130 + 140);
    expect(output.macronutrients.carbohydrate).toBeCloseTo(28 + 1.2);
    expect(output.macronutrients.protein).toBeCloseTo(2.7 + 12);
    expect(output.macronutrients.fat).toBeCloseTo(0.3 + 10);
    expect(output.fiber).toEqual({ amount: 1.6, itemsWithoutData: 1 });
  });
});
