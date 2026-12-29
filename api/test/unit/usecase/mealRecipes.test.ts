import CreateMealUseCase from "../../../src/application/usecase/meal/CreateMeal";
import GetMealUseCase from "../../../src/application/usecase/meal/GetMeal";
import { MealRecipeInput } from "../../../src/application/usecase/meal/MealInput";
import UpdateMealUseCase from "../../../src/application/usecase/meal/UpdateMeal";
import {
  ItemNotFoundError,
  RecipeNotFoundError,
  ValidationError,
} from "../../../src/domain/error/DomainError";
import FixedClock from "../../doubles/FixedClock";
import MealRepositoryMemory from "../../doubles/MealRepositoryMemory";
import MealTypeRepositoryMemory from "../../doubles/MealTypeRepositoryMemory";
import { LUNCH_MEAL_TYPE_ID } from "../../doubles/systemMealTypes";
import {
  NOW,
  OTHER_USER_ID,
  RecipeSetup,
  setUpRecipes,
  UNKNOWN_ID,
  USER_ID,
} from "./recipeFixtures";

describe("Meals with recipes", () => {
  let setup: RecipeSetup;
  let createMeal: CreateMealUseCase;
  let updateMeal: UpdateMealUseCase;
  let getMeal: GetMealUseCase;
  let recipeId: number;

  beforeEach(async () => {
    setup = await setUpRecipes();
    const { itemRepository, recipeRepository } = setup;
    const mealRepository = new MealRepositoryMemory();
    const mealTypes = new MealTypeRepositoryMemory();
    createMeal = new CreateMealUseCase(
      mealRepository,
      itemRepository,
      mealTypes,
      recipeRepository,
      new FixedClock(NOW),
    );
    updateMeal = new UpdateMealUseCase(mealRepository, itemRepository, mealTypes, recipeRepository);
    getMeal = new GetMealUseCase(mealRepository);
    ({ recipeId } = await setup.createRecipe.execute(USER_ID, setup.sandwich));
  });

  function sandwichBlock(overrides: Partial<MealRecipeInput> = {}): MealRecipeInput {
    return {
      recipeId,
      name: "Sandwich",
      portions: 1,
      customized: false,
      items: [
        { itemId: setup.breadId, quantity: 50 },
        { itemId: setup.cheeseId, quantity: 25 },
      ],
      ...overrides,
    };
  }

  function mealWith(
    recipes: MealRecipeInput[],
    items = [{ itemId: setup.breadId, quantity: 100 }],
  ) {
    return { date: "2026-12-28", mealTypeId: LUNCH_MEAL_TYPE_ID, items, recipes };
  }

  test("Should keep recipes apart from the loose items, totalling both", async () => {
    const created = await createMeal.execute(USER_ID, mealWith([sandwichBlock()]));

    const meal = await getMeal.execute(USER_ID, created.mealId);
    expect(created.calories).toBeCloseTo(525);
    expect(created.recipes).toEqual(meal.recipes);
    expect(meal.calories).toBeCloseTo(525);
    expect(meal.fiber).toEqual({ amount: 3, itemsWithoutData: 1 });
    expect(meal.items.map(({ quantity }) => quantity)).toEqual([100]);
    expect(meal.recipes).toEqual([
      {
        recipeId,
        name: "Sandwich",
        portions: 1,
        customized: false,
        calories: 225,
        macronutrients: { carbohydrate: 43.5, protein: 6, fat: 2.25 },
        fiber: { amount: 1, itemsWithoutData: 1 },
        items: [
          expect.objectContaining({ itemId: setup.breadId, name: "Bread", quantity: 50 }),
          expect.objectContaining({ itemId: setup.cheeseId, name: "Cheese", quantity: 25 }),
        ],
      },
    ]);
  });

  test("Should accept a meal made only of recipes, even the same one twice", async () => {
    const { mealId } = await createMeal.execute(
      USER_ID,
      mealWith([sandwichBlock(), sandwichBlock({ portions: 2 })], []),
    );

    const { recipes } = await getMeal.execute(USER_ID, mealId);
    expect(recipes.map(({ portions }) => portions)).toEqual([1, 2]);
  });

  test("Should answer no recipes for a meal registered without them", async () => {
    const { recipes, ...input } = mealWith([]);
    const { mealId } = await createMeal.execute(USER_ID, input);

    expect((await getMeal.execute(USER_ID, mealId)).recipes).toEqual(recipes);
  });

  test("Should replace the recipes on update", async () => {
    const { mealId } = await createMeal.execute(USER_ID, mealWith([sandwichBlock()]));

    const updated = await updateMeal.execute(
      USER_ID,
      mealId,
      mealWith([
        sandwichBlock({ customized: true, items: [{ itemId: setup.breadId, quantity: 50 }] }),
      ]),
    );

    expect(updated.calories).toBeCloseTo(450);
    expect((await getMeal.execute(USER_ID, mealId)).recipes).toEqual(updated.recipes);
    expect(updated.recipes[0]).toMatchObject({ customized: true, calories: 150 });
  });

  test("Should keep editable a meal whose recipe was deleted", async () => {
    const { mealId } = await createMeal.execute(USER_ID, mealWith([sandwichBlock()]));
    await setup.recipeRepository.deleteRecipe(USER_ID, recipeId);

    const updated = await updateMeal.execute(
      USER_ID,
      mealId,
      mealWith([sandwichBlock({ recipeId: null })]),
    );

    expect(updated.recipes[0]).toMatchObject({ recipeId: null, name: "Sandwich" });
  });

  test("Should refuse an unknown recipe or one of another user", async () => {
    const othersRecipe = await setup.createRecipe.execute(OTHER_USER_ID, setup.sandwich);

    for (const refused of [UNKNOWN_ID, othersRecipe.recipeId]) {
      await expect(
        createMeal.execute(USER_ID, mealWith([sandwichBlock({ recipeId: refused })])),
      ).rejects.toThrow(RecipeNotFoundError);
    }
  });

  test("Should refuse an unknown item inside a recipe", async () => {
    const items = [{ itemId: UNKNOWN_ID, quantity: 1 }];

    await expect(createMeal.execute(USER_ID, mealWith([sandwichBlock({ items })]))).rejects.toThrow(
      ItemNotFoundError,
    );
  });

  test("Should refuse a meal without items and recipes", async () => {
    await expect(createMeal.execute(USER_ID, mealWith([], []))).rejects.toThrow(
      new ValidationError("Meal must have at least one item"),
    );
  });
});
