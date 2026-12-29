import MealRepository from "../../src/application/repository/MealRepository";
import { steppingCreationTimes } from "../doubles/steppingCreationTimes";
import Item from "../../src/domain/entity/Item";
import Meal, { CreateMealProps } from "../../src/domain/entity/Meal";
import MealItem from "../../src/domain/entity/MealItem";
import MealRecipe, { MealRecipeProps } from "../../src/domain/entity/MealRecipe";
import MealType from "../../src/domain/entity/MealType";
import { MealNotFoundError } from "../../src/domain/error/DomainError";

export type MealRepositoryHarness = {
  repository: MealRepository;
  persistedItem: Item;
  lunchMealType: MealType;
  dinnerMealType: MealType;
  createUser(): Promise<number>;
  createRecipe(userId: number, name: string): Promise<number>;
  deleteRecipe(userId: number, recipeId: number): Promise<void>;
  dispose(createdMealIds: number[]): Promise<void>;
};

const UNKNOWN_MEAL_ID = 2_000_000_000;
const DAY_WITHOUT_REAL_MEALS = "2997-06-15";
const DATE_LISTED_BEFORE_ANY_REAL_MEAL = "2999-12-31";
const DAY_FOR_TOTALS = "2997-07-20";
const EMPTY_DAY = "2997-07-21";
const DAY_FOR_OTHER_USER = "2997-08-10";
const DAY_FOR_MEAL_TYPE_FILTER = "2997-09-01";
const RANGE_FIRST_DAY = "2997-10-06";
const RANGE_EMPTY_DAY = "2997-10-07";
const RANGE_LAST_DAY = "2997-10-08";
const DAY_BEFORE_RANGE = "2997-10-05";
const DAY_AFTER_RANGE = "2997-10-09";
const DAY_WITH_PARTIAL_FIBER = "2997-11-03";
const DAY_WITH_UNKNOWN_FIBER = "2997-11-04";
const DAY_WITH_RECIPES = "2997-11-05";

export function describeMealRepositoryContract(
  createHarness: () => Promise<MealRepositoryHarness>,
) {
  describe("MealRepository contract", () => {
    let harness: MealRepositoryHarness;
    let repository: MealRepository;
    let ownerId: number;
    let otherUserId: number;
    const createdMealIds: number[] = [];

    beforeAll(async () => {
      harness = await createHarness();
      repository = harness.repository;
      ownerId = await harness.createUser();
      otherUserId = await harness.createUser();
    });

    afterAll(async () => {
      await harness.dispose(createdMealIds);
    });

    const nextCreatedAt = steppingCreationTimes();

    function mealProps(overrides: Partial<CreateMealProps> = {}): CreateMealProps {
      return {
        userId: ownerId,
        mealType: harness.lunchMealType,
        description: "Rice",
        date: "2026-11-06",
        items: [MealItem.create(harness.persistedItem, 150)],
        ...overrides,
      };
    }

    function itemWithFiber(fiber: number | null): Item {
      const item = harness.persistedItem;
      return new Item({
        id: item.getId()!,
        name: item.getName(),
        unit: item.getUnit(),
        calories: item.getCalories(),
        ...item.getMacronutrients(),
        fiber,
        createdAt: item.getCreatedAt(),
      });
    }

    let lastCreatedAt: Date | undefined;

    async function save(overrides: Partial<CreateMealProps> = {}) {
      const createdAt = nextCreatedAt();
      const { mealId } = await repository.saveMeal(Meal.create(mealProps(overrides), createdAt));
      createdMealIds.push(mealId);
      lastCreatedAt = createdAt;
      return mealId;
    }

    test("Should save a meal with its items and read it back by id", async () => {
      const mealId = await save();

      const meal = await repository.getMealById(ownerId, mealId);

      expect(meal).toBeInstanceOf(Meal);
      expect(meal?.getId()).toBe(mealId);
      expect(meal?.getUserId()).toBe(ownerId);
      expect(meal?.getMealType()).toEqual({ id: harness.lunchMealType.getId(), name: "Almoço" });
      expect(meal?.getDescription()).toBe("Rice");
      expect(meal?.getDate()).toBe("2026-11-06");
      expect(meal?.getCreatedAt()).toEqual(lastCreatedAt);
      expect(meal?.getCalories()).toBeCloseTo(195);
      expect(meal?.getItems()).toHaveLength(1);
      expect(meal?.getItems()[0]?.getItemId()).toBe(harness.persistedItem.getId());
      expect(meal?.getItems()[0]?.getName()).toBe(harness.persistedItem.getName());
      expect(meal?.getItems()[0]?.getUnit()).toBe("g");
      expect(meal?.getItems()[0]?.getQuantity()).toBe(150);
      expect(meal?.getItems()[0]?.getMacronutrients().protein).toBeCloseTo(4.05);
    });

    test.each([2, 0, null])("Should save and read back items with fiber %p", async (fiber) => {
      const mealId = await save({ items: [MealItem.create(itemWithFiber(fiber), 100)] });

      const meal = await repository.getMealById(ownerId, mealId);

      expect(meal?.getItems()[0]?.getFiber()).toBe(fiber);
    });

    test("Should replace the fiber of the items on update", async () => {
      const mealId = await save({ items: [MealItem.create(itemWithFiber(null), 100)] });
      const saved = (await repository.getMealById(ownerId, mealId))!;

      await repository.updateMeal(
        saved.update(mealProps({ items: [MealItem.create(itemWithFiber(2), 150)] })),
      );

      const updated = await repository.getMealById(ownerId, mealId);
      expect(updated?.getFiber()).toEqual({ amount: 3, itemsWithoutData: 0 });
    });

    test("Should total the fiber of a day without counting any meal twice", async () => {
      const date = DAY_WITH_PARTIAL_FIBER;
      const [known, zero, unknown] = [2, 0, null].map((fiber) =>
        MealItem.create(itemWithFiber(fiber), 100),
      ) as [MealItem, MealItem, MealItem];
      await save({ date, items: [known, zero, unknown] });
      await save({ date, items: [unknown] });
      await save({ date, items: [known] });

      const totals = await repository.getDailyTotals(ownerId, date);

      expect(totals.fiber).toEqual({ amount: 4, itemsWithoutData: 2 });
      expect(totals.mealCount).toBe(3);
      expect(totals.calories).toBeCloseTo(known.getCalories() * 5);
    });

    test("Should have unknown fiber on a day when no item has it", async () => {
      const date = DAY_WITH_UNKNOWN_FIBER;
      await save({ date, items: [MealItem.create(itemWithFiber(null), 100)] });

      const totals = await repository.getDailyTotals(ownerId, date);

      expect(totals.fiber).toEqual({ amount: null, itemsWithoutData: 1 });
    });

    describe("with recipes", () => {
      let recipeId: number;

      beforeAll(async () => {
        recipeId = await harness.createRecipe(ownerId, "Sandwich");
      });

      function block(quantities: number[], overrides: Partial<MealRecipeProps> = {}) {
        return new MealRecipe({
          recipeId,
          name: "Sandwich",
          portions: 1,
          customized: false,
          items: quantities.map((quantity) => MealItem.create(harness.persistedItem, quantity)),
          ...overrides,
        });
      }

      const quantitiesOf = (holder: Meal | MealRecipe) =>
        holder.getItems().map((item) => item.getQuantity());

      async function read(mealId: number) {
        return (await repository.getMealById(ownerId, mealId))!;
      }

      test("Should read back each recipe with its own items, apart from the loose ones", async () => {
        const mealId = await save({
          items: [MealItem.create(harness.persistedItem, 10)],
          recipes: [
            block([20, 30]),
            block([40], { name: "Old name", portions: 0.33, customized: true }),
          ],
        });

        const meal = await read(mealId);

        expect(quantitiesOf(meal)).toEqual([10]);
        const [first, second] = meal.getRecipes() as [MealRecipe, MealRecipe];
        expect(quantitiesOf(first)).toEqual([20, 30]);
        expect(quantitiesOf(second)).toEqual([40]);
        expect(first.getRecipeId()).toBe(recipeId);
        expect([first.getName(), first.getPortions(), first.isCustomized()]).toEqual([
          "Sandwich",
          1,
          false,
        ]);
        expect([second.getName(), second.getPortions(), second.isCustomized()]).toEqual([
          "Old name",
          0.33,
          true,
        ]);
        expect(meal.getCalories()).toBeCloseTo(130);
      });

      test("Should keep the order of many recipes and items", async () => {
        const quantities = Array.from({ length: 12 }, (_, index) => index + 1);
        const mealId = await save({
          items: [],
          recipes: quantities.map((quantity) => block([quantity, quantity + 100])),
        });

        expect((await read(mealId)).getRecipes().map(quantitiesOf)).toEqual(
          quantities.map((quantity) => [quantity, quantity + 100]),
        );
      });

      test("Should replace the recipes on update", async () => {
        const mealId = await save({ recipes: [block([20]), block([30])] });

        await repository.updateMeal(
          (await read(mealId)).update(mealProps({ items: [], recipes: [block([50, 60])] })),
        );

        const updated = await read(mealId);
        expect(quantitiesOf(updated)).toEqual([]);
        expect(updated.getRecipes().map(quantitiesOf)).toEqual([[50, 60]]);
      });

      test("Should remove the recipes on update", async () => {
        const mealId = await save({ recipes: [block([20])] });

        await repository.updateMeal((await read(mealId)).update(mealProps({ recipes: [] })));

        const updated = await read(mealId);
        expect(updated.getRecipes()).toEqual([]);
        expect(quantitiesOf(updated)).toEqual([150]);
      });

      test("Should count the items of the recipes in the totals of the day", async () => {
        await save({
          date: DAY_WITH_RECIPES,
          items: [MealItem.create(itemWithFiber(2), 100)],
          recipes: [
            block([], {
              items: [
                MealItem.create(itemWithFiber(2), 50),
                MealItem.create(itemWithFiber(null), 50),
              ],
            }),
          ],
        });

        const totals = await repository.getDailyTotals(ownerId, DAY_WITH_RECIPES);

        expect(totals.mealCount).toBe(1);
        expect(totals.calories).toBeCloseTo(260);
        expect(totals.fiber).toEqual({ amount: 3, itemsWithoutData: 1 });
      });

      test("Should keep the recipe of a meal after the recipe is deleted", async () => {
        const deletedId = await harness.createRecipe(ownerId, "Short-lived");
        const mealId = await save({
          recipes: [block([20], { recipeId: deletedId, name: "Short-lived" })],
        });

        await harness.deleteRecipe(ownerId, deletedId);

        const [kept] = (await read(mealId)).getRecipes() as [MealRecipe];
        expect(kept.getRecipeId()).toBeNull();
        expect(kept.getName()).toBe("Short-lived");
        expect(quantitiesOf(kept)).toEqual([20]);
      });
    });

    test("Should return null for an unknown id", async () => {
      expect(await repository.getMealById(ownerId, UNKNOWN_MEAL_ID)).toBeNull();
    });

    test("Should update a meal replacing its items and keeping its creation date", async () => {
      const mealId = await save();
      const saved = (await repository.getMealById(ownerId, mealId))!;
      const item = harness.persistedItem;

      const result = await repository.updateMeal(
        saved.update(
          mealProps({
            mealType: harness.dinnerMealType,
            description: "Bigger",
            date: "2026-10-31",
            items: [MealItem.create(item, 100), MealItem.create(item, 20)],
          }),
        ),
      );

      expect(result).toEqual({ mealId });
      const updated = await repository.getMealById(ownerId, mealId);
      expect(updated?.getMealType()).toEqual({
        id: harness.dinnerMealType.getId(),
        name: "Jantar",
      });
      expect(updated?.getDescription()).toBe("Bigger");
      expect(updated?.getDate()).toBe("2026-10-31");
      expect(updated?.getCreatedAt()).toEqual(saved.getCreatedAt());
      expect(updated?.getItems().map((mealItem) => mealItem.getQuantity())).toEqual([100, 20]);
      expect(updated?.getCalories()).toBeCloseTo(156);
    });

    test("Should throw MealNotFoundError when updating an unknown meal", async () => {
      const mealId = await save();
      const saved = (await repository.getMealById(ownerId, mealId))!;
      await repository.deleteMeal(ownerId, mealId);

      await expect(repository.updateMeal(saved.update(mealProps()))).rejects.toThrow(
        MealNotFoundError,
      );
      expect(await repository.getMealById(ownerId, mealId)).toBeNull();
    });

    test("Should delete a meal", async () => {
      const mealId = await save();

      await repository.deleteMeal(ownerId, mealId);

      expect(await repository.getMealById(ownerId, mealId)).toBeNull();
    });

    test("Should list meals by most recent date, newest first, with the total", async () => {
      const before = await repository.getMeals(ownerId, { page: 1, limit: 1 });
      const first = await save({ date: DATE_LISTED_BEFORE_ANY_REAL_MEAL });
      const second = await save({ date: DATE_LISTED_BEFORE_ANY_REAL_MEAL });

      const page1 = await repository.getMeals(ownerId, { page: 1, limit: 2 });
      const page2 = await repository.getMeals(ownerId, { page: 2, limit: 1 });

      expect(page1.meals.map((meal) => meal.getId())).toEqual([second, first]);
      expect(page2.meals.map((meal) => meal.getId())).toEqual([first]);
      expect(page1.total).toBe(before.total + 2);
      expect(page1.meals[0]?.getItems()).toHaveLength(1);
    });

    test("Should list each meal with only its own items, in insertion order", async () => {
      const item = harness.persistedItem;
      const single = await save({
        date: DATE_LISTED_BEFORE_ANY_REAL_MEAL,
        items: [MealItem.create(item, 150)],
      });
      const double = await save({
        date: DATE_LISTED_BEFORE_ANY_REAL_MEAL,
        items: [MealItem.create(item, 100), MealItem.create(item, 20)],
      });

      const { meals } = await repository.getMeals(ownerId, { page: 1, limit: 2 });
      const quantitiesByMealId = new Map(
        meals.map((meal) => [meal.getId(), meal.getItems().map((i) => i.getQuantity())]),
      );

      expect(quantitiesByMealId.get(single)).toEqual([150]);
      expect(quantitiesByMealId.get(double)).toEqual([100, 20]);
    });

    test("Should filter by meal type, counting only matches", async () => {
      const lunch = await save({ mealType: harness.lunchMealType, date: DAY_FOR_MEAL_TYPE_FILTER });
      const dinner = await save({
        mealType: harness.dinnerMealType,
        date: DAY_FOR_MEAL_TYPE_FILTER,
      });
      const laterDinner = await save({
        mealType: harness.dinnerMealType,
        date: DAY_FOR_MEAL_TYPE_FILTER,
      });

      const { meals, total } = await repository.getMeals(ownerId, {
        page: 1,
        limit: 10,
        date: DAY_FOR_MEAL_TYPE_FILTER,
        mealTypeId: harness.dinnerMealType.getId(),
      });

      expect(meals.map((meal) => meal.getId())).toEqual([laterDinner, dinner]);
      expect(meals.map((meal) => meal.getId())).not.toContain(lunch);
      expect(total).toBe(2);
    });

    test("Should paginate the meals filtered by meal type", async () => {
      const page2 = await repository.getMeals(ownerId, {
        page: 2,
        limit: 1,
        date: DAY_FOR_MEAL_TYPE_FILTER,
        mealTypeId: harness.dinnerMealType.getId(),
      });

      expect(page2.meals).toHaveLength(1);
      expect(page2.meals[0]?.getMealType().name).toBe("Jantar");
      expect(page2.total).toBe(2);
    });

    test("Should filter by date", async () => {
      const onTheDay = await save({ date: DAY_WITHOUT_REAL_MEALS });
      const dayBefore = await save({ date: "2997-06-14" });

      const { meals, total } = await repository.getMeals(ownerId, {
        page: 1,
        limit: 100,
        date: DAY_WITHOUT_REAL_MEALS,
      });

      const ids = meals.map((meal) => meal.getId());
      expect(ids).toContain(onTheDay);
      expect(ids).not.toContain(dayBefore);
      expect(meals.every((meal) => meal.getDate() === DAY_WITHOUT_REAL_MEALS)).toBe(true);
      expect(total).toBe(meals.length);
    });

    test("Should sum the meals of a day, however many there are", async () => {
      const item = harness.persistedItem;
      await save({ date: DAY_FOR_TOTALS, items: [MealItem.create(item, 150)] });
      await save({ date: DAY_FOR_TOTALS, items: [MealItem.create(item, 50)] });
      await save({ date: "2997-07-19", items: [MealItem.create(item, 100)] });

      const totals = await repository.getDailyTotals(ownerId, DAY_FOR_TOTALS);

      const perGram = (value: number) => (value / item.getUnitBase()) * 200;
      const { carbohydrate, protein, fat } = item.getMacronutrients();
      expect(totals.mealCount).toBe(2);
      expect(totals.calories).toBeCloseTo(perGram(item.getCalories()));
      expect(totals.carbohydrate).toBeCloseTo(perGram(carbohydrate));
      expect(totals.protein).toBeCloseTo(perGram(protein));
      expect(totals.fat).toBeCloseTo(perGram(fat));
    });

    test("Should answer zero totals for a day without meals", async () => {
      expect(await repository.getDailyTotals(ownerId, EMPTY_DAY)).toEqual({
        mealCount: 0,
        calories: 0,
        carbohydrate: 0,
        protein: 0,
        fat: 0,
        fiber: { amount: 0, itemsWithoutData: 0 },
      });
    });

    test("Should sum each day of a range, the empty ones and the bounds included", async () => {
      const item = harness.persistedItem;
      await save({ date: DAY_BEFORE_RANGE, items: [MealItem.create(item, 100)] });
      await save({ date: RANGE_FIRST_DAY, items: [MealItem.create(item, 100)] });
      await save({ date: RANGE_FIRST_DAY, items: [MealItem.create(item, 50)] });
      await save({ date: RANGE_LAST_DAY, items: [MealItem.create(item, 200)] });
      await save({ date: DAY_AFTER_RANGE, items: [MealItem.create(item, 100)] });
      await save({ userId: otherUserId, date: RANGE_EMPTY_DAY });

      const days = await repository.getDailyTotalsInRange(ownerId, RANGE_FIRST_DAY, RANGE_LAST_DAY);

      const perGram = (grams: number) => (item.getCalories() / item.getUnitBase()) * grams;
      expect(days.map(({ date, mealCount }) => ({ date, mealCount }))).toEqual([
        { date: RANGE_FIRST_DAY, mealCount: 2 },
        { date: RANGE_EMPTY_DAY, mealCount: 0 },
        { date: RANGE_LAST_DAY, mealCount: 1 },
      ]);
      expect(days[0]?.calories).toBeCloseTo(perGram(150));
      expect(days[0]?.protein).toBeCloseTo(
        (item.getMacronutrients().protein / item.getUnitBase()) * 150,
      );
      expect(days[1]).toEqual({
        date: RANGE_EMPTY_DAY,
        mealCount: 0,
        calories: 0,
        carbohydrate: 0,
        protein: 0,
        fat: 0,
        fiber: { amount: 0, itemsWithoutData: 0 },
      });
      expect(days[2]?.calories).toBeCloseTo(perGram(200));
    });

    describe("owned by another user", () => {
      let othersMealId: number;

      beforeAll(async () => {
        othersMealId = await save({ userId: otherUserId, date: DAY_FOR_OTHER_USER });
      });

      test("Should not find a meal of another user by id", async () => {
        expect(await repository.getMealById(ownerId, othersMealId)).toBeNull();
        expect((await repository.getMealById(otherUserId, othersMealId))?.getId()).toBe(
          othersMealId,
        );
      });

      test("Should not list nor count the meals of another user", async () => {
        const { meals, total } = await repository.getMeals(ownerId, {
          page: 1,
          limit: 100,
          date: DAY_FOR_OTHER_USER,
        });

        expect(meals).toEqual([]);
        expect(total).toBe(0);
      });

      test("Should not sum the meals of another user", async () => {
        expect((await repository.getDailyTotals(ownerId, DAY_FOR_OTHER_USER)).mealCount).toBe(0);
        expect((await repository.getDailyTotals(otherUserId, DAY_FOR_OTHER_USER)).mealCount).toBe(
          1,
        );
      });

      test("Should refuse to update a meal of another user", async () => {
        const impostor = ownedBy(
          ownerId,
          (await repository.getMealById(otherUserId, othersMealId))!,
        );

        await expect(
          repository.updateMeal(impostor.update(mealProps({ mealType: harness.dinnerMealType }))),
        ).rejects.toThrow(MealNotFoundError);
        expect((await repository.getMealById(otherUserId, othersMealId))?.getMealType().name).toBe(
          "Almoço",
        );
      });

      test("Should not delete a meal of another user", async () => {
        await repository.deleteMeal(ownerId, othersMealId);

        expect(await repository.getMealById(otherUserId, othersMealId)).not.toBeNull();
      });
    });
  });
}

function ownedBy(userId: number, meal: Meal): Meal {
  return new Meal({
    id: meal.getId()!,
    userId,
    mealType: meal.getMealType(),
    description: meal.getDescription(),
    date: meal.getDate(),
    items: meal.getItems(),
    recipes: meal.getRecipes(),
    calories: meal.getCalories(),
    ...meal.getMacronutrients(),
    createdAt: meal.getCreatedAt(),
  });
}
