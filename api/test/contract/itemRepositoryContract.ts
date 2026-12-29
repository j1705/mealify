import { ItemSort } from "../../src/application/query/ItemListQuery";
import { steppingCreationTimes } from "../doubles/steppingCreationTimes";
import ItemRepository from "../../src/application/repository/ItemRepository";
import Item, { CreateItemProps } from "../../src/domain/entity/Item";
import {
  ConflictError,
  ItemAlreadyRegisteredError,
  ItemNotFoundError,
} from "../../src/domain/error/DomainError";

export type ItemRepositoryHarness = {
  repository: ItemRepository;
  createUser(): Promise<number>;
  markAsUsedInMeal(itemId: number, userId: number): Promise<void>;
  markAsUsedInRecipe(itemId: number, userId: number): Promise<void>;
  dispose(createdItemIds: number[]): Promise<void>;
};

const UNKNOWN_ITEM_ID = 2_000_000_000;
const NEWEST_FIRST: ItemSort = { field: "createdAt", order: "desc" };

async function untilNextMillisecond() {
  const start = Date.now();
  while (Date.now() === start) await new Promise((resolve) => setImmediate(resolve));
}

export function describeItemRepositoryContract(
  createHarness: () => Promise<ItemRepositoryHarness>,
) {
  describe("ItemRepository contract", () => {
    let harness: ItemRepositoryHarness;
    let repository: ItemRepository;
    const createdItemIds: number[] = [];
    const runTag = `Contract${Date.now()}${Math.random().toString(36).slice(2, 6)}`;
    let nameSequence = 0;
    const uniqueName = (label = "item") => `${runTag} ${label} ${++nameSequence}`;

    const nextCreatedAt = steppingCreationTimes();

    let userId: number;
    let otherUserId: number;

    beforeAll(async () => {
      harness = await createHarness();
      repository = harness.repository;
      userId = await harness.createUser();
      otherUserId = await harness.createUser();
    });

    afterAll(async () => {
      await harness.dispose(createdItemIds);
    });

    async function save(overrides: Partial<CreateItemProps> = {}) {
      const props: CreateItemProps = {
        name: uniqueName(),
        unit: "g",
        calories: 130,
        carbohydrate: 28,
        protein: 2.7,
        fat: 0.3,
        ...overrides,
      };
      const createdAt = nextCreatedAt();
      const { itemId } = await repository.saveItem(Item.create(props, createdAt));
      createdItemIds.push(itemId);
      return { itemId, props, createdAt };
    }

    function changedCopy(item: Item, changes: Partial<CreateItemProps>) {
      return new Item({
        id: item.getId()!,
        name: item.getName(),
        unit: item.getUnit(),
        calories: item.getCalories(),
        ...item.getMacronutrients(),
        fiber: item.getFiber(),
        createdAt: item.getCreatedAt(),
        ...changes,
      });
    }

    test("Should save an item and read it back by id", async () => {
      const { itemId, props, createdAt } = await save();

      const item = await repository.getItemById(itemId);

      expect(item).toBeInstanceOf(Item);
      expect(item?.getId()).toBe(itemId);
      expect(item?.getName()).toBe(props.name);
      expect(item?.getUnit()).toBe("g");
      expect(item?.getCalories()).toBe(130);
      expect(item?.getMacronutrients()).toEqual({ carbohydrate: 28, protein: 2.7, fat: 0.3 });
      expect(item?.getCreatedAt()).toEqual(createdAt);
    });

    test.each([2.7, 0, null])("Should save and read back fiber %p", async (fiber) => {
      const { itemId } = await save({ fiber });

      expect((await repository.getItemById(itemId))?.getFiber()).toBe(fiber);
    });

    test.each([3.1, null])("Should update the fiber to %p", async (fiber) => {
      const { itemId } = await save({ fiber: 2.7 });
      const saved = (await repository.getItemById(itemId))!;

      await repository.updateItem(changedCopy(saved, { fiber }));

      expect((await repository.getItemById(itemId))?.getFiber()).toBe(fiber);
    });

    describe("TACO code", () => {
      const props = { unit: "g", calories: 128, carbohydrate: 28.1, protein: 2.5, fat: 0.2 };
      const unusedTacoCode = () => 1_000_000 + Math.floor(Math.random() * 1_000_000_000);

      async function saveFromTaco(tacoCode: number) {
        const item = Item.createFromTaco({ ...props, name: uniqueName() }, tacoCode, new Date());
        const { itemId } = await repository.saveItem(item);
        createdItemIds.push(itemId);
        return itemId;
      }

      test("Should save and read back the code, keeping it after an update", async () => {
        const tacoCode = unusedTacoCode();
        const itemId = await saveFromTaco(tacoCode);
        const saved = (await repository.getItemById(itemId))!;
        expect(saved.getTacoCode()).toBe(tacoCode);

        await repository.updateItem(saved.update({ ...props, name: uniqueName("renamed") }));

        expect((await repository.getItemById(itemId))?.getTacoCode()).toBe(tacoCode);
      });

      test("Should have no code when the item does not come from TACO", async () => {
        const { itemId } = await save();
        expect((await repository.getItemById(itemId))?.getTacoCode()).toBeNull();
      });

      test("Should refuse a second item with the same code, even with another name", async () => {
        const tacoCode = unusedTacoCode();
        await saveFromTaco(tacoCode);

        await expect(saveFromTaco(tacoCode)).rejects.toThrow(ItemAlreadyRegisteredError);
      });
    });

    test("Should keep a name of 100 characters", async () => {
      const longestName = uniqueName("longest").padEnd(100, "x");
      const { itemId } = await save({ name: longestName });

      expect((await repository.getItemById(itemId))?.getName()).toBe(longestName);
    });

    test("Should return null for an unknown id", async () => {
      expect(await repository.getItemById(UNKNOWN_ITEM_ID)).toBeNull();
    });

    test("Should refuse to save a name already registered, ignoring case", async () => {
      const { props } = await save();
      const sameNameUpperCase = Item.create(
        { ...props, name: props.name.toUpperCase() },
        new Date(),
      );

      await expect(repository.saveItem(sameNameUpperCase)).rejects.toThrow(
        ItemAlreadyRegisteredError,
      );
      const { items } = await repository.getItems({
        page: 1,
        limit: 100,
        search: props.name,
        sort: NEWEST_FIRST,
      });
      const sameName = items.filter(
        (item) => item.getName().toLowerCase() === props.name.toLowerCase(),
      );
      expect(sameName).toHaveLength(1);
    });

    test("Should refuse to rename an item to a name already registered, ignoring case", async () => {
      const { props: taken } = await save();
      const { itemId } = await save();
      const saved = (await repository.getItemById(itemId))!;

      await expect(
        repository.updateItem(changedCopy(saved, { name: taken.name.toUpperCase() })),
      ).rejects.toThrow(ItemAlreadyRegisteredError);
      expect((await repository.getItemById(itemId))?.getName()).toBe(saved.getName());
    });

    test("Should let an item be updated keeping its own name in another case", async () => {
      const { itemId, props } = await save();
      const saved = (await repository.getItemById(itemId))!;

      await repository.updateItem(changedCopy(saved, { name: props.name.toUpperCase() }));

      expect((await repository.getItemById(itemId))?.getName()).toBe(props.name.toUpperCase());
    });

    test("Should update an existing item", async () => {
      const { itemId } = await save();
      const saved = (await repository.getItemById(itemId))!;

      const result = await repository.updateItem(changedCopy(saved, { calories: 140 }));

      expect(result).toEqual({ itemId });
      expect((await repository.getItemById(itemId))?.getCalories()).toBe(140);
    });

    test("Should throw ItemNotFoundError when updating an unknown item", async () => {
      const { itemId } = await save();
      const saved = (await repository.getItemById(itemId))!;
      await repository.deleteItem(itemId);

      await expect(repository.updateItem(saved)).rejects.toThrow(ItemNotFoundError);
      expect(await repository.getItemById(itemId)).toBeNull();
    });

    test("Should delete an item", async () => {
      const { itemId } = await save();

      await repository.deleteItem(itemId);

      expect(await repository.getItemById(itemId)).toBeNull();
    });

    test("Should tell whether an item is used in a meal", async () => {
      const { itemId } = await save();
      expect(await repository.isUsedInMeals(itemId)).toBe(false);

      await harness.markAsUsedInMeal(itemId, userId);

      expect(await repository.isUsedInMeals(itemId)).toBe(true);
    });

    test("Should rank the items by how many meals use them, leaving unused ones out", async () => {
      const { itemId: once } = await save();
      const { itemId: thrice } = await save();
      const { itemId: unused } = await save();
      await harness.markAsUsedInMeal(once, userId);
      for (let meal = 0; meal < 3; meal++) await harness.markAsUsedInMeal(thrice, userId);

      const ranking = await repository.getMostUsedItems(userId, 100);

      const ours = ranking.filter(({ item }) => [once, thrice, unused].includes(item.getId()!));
      expect(ours.map(({ item, mealCount }) => [item.getId(), mealCount])).toEqual([
        [thrice, 3],
        [once, 1],
      ]);
    });

    test("Should return at most the given number of most used items", async () => {
      const { itemId: first } = await save();
      const { itemId: second } = await save();
      await harness.markAsUsedInMeal(first, userId);
      await harness.markAsUsedInMeal(second, userId);

      expect(await repository.getMostUsedItems(userId, 1)).toHaveLength(1);
    });

    test("Should rank only the meals of the given user", async () => {
      const { itemId: mine } = await save();
      const { itemId: theirs } = await save();
      await harness.markAsUsedInMeal(mine, userId);
      for (let meal = 0; meal < 3; meal++) await harness.markAsUsedInMeal(theirs, otherUserId);
      await harness.markAsUsedInMeal(mine, otherUserId);

      const ranking = await repository.getMostUsedItems(userId, 100);

      const ours = ranking.filter(({ item }) => [mine, theirs].includes(item.getId()!));
      expect(ours.map(({ item, mealCount }) => [item.getId(), mealCount])).toEqual([[mine, 1]]);
    });

    test("Should tell that an item is used even when only another user's meal uses it", async () => {
      const { itemId } = await save();

      await harness.markAsUsedInMeal(itemId, otherUserId);

      expect(await repository.isUsedInMeals(itemId)).toBe(true);
    });

    test("Should refuse to delete an item used in a meal and keep it", async () => {
      const { itemId } = await save();
      await harness.markAsUsedInMeal(itemId, userId);

      await expect(repository.deleteItem(itemId)).rejects.toThrow(
        new ConflictError("Item is used in a meal"),
      );
      expect(await repository.getItemById(itemId)).not.toBeNull();
      expect(await repository.isUsedInMeals(itemId)).toBe(true);
    });

    test("Should refuse to delete an item used in a recipe and keep it", async () => {
      const { itemId } = await save();
      expect(await repository.isUsedInRecipes(itemId)).toBe(false);

      await harness.markAsUsedInRecipe(itemId, userId);

      expect(await repository.isUsedInRecipes(itemId)).toBe(true);
      expect(await repository.isUsedInMeals(itemId)).toBe(false);
      await expect(repository.deleteItem(itemId)).rejects.toThrow(
        new ConflictError("Item is used in a recipe"),
      );
      expect(await repository.getItemById(itemId)).not.toBeNull();
    });

    test("Should search by part of the name ignoring case and accents, newest first", async () => {
      const searchMealType = uniqueName("find");
      const pepper = await save({ name: `${searchMealType} Jalapeño pepper` });
      const salsa = await save({ name: `${searchMealType} Jalapeno salsa` });
      const rice = await save({ name: `${searchMealType} Rice` });
      const createdHere = new Set([pepper.itemId, salsa.itemId, rice.itemId]);

      const { items } = await repository.getItems({
        page: 1,
        limit: 100,
        search: "JALAPEÑO",
        sort: NEWEST_FIRST,
      });

      expect(items.map((item) => item.getId()).filter((id) => createdHere.has(id!))).toEqual([
        salsa.itemId,
        pepper.itemId,
      ]);
    });

    describe("searching by several words", () => {
      const cookedRice = `${runTag} Arroz, tipo 1, cozido`;
      const rawRice = `${runTag} Arroz, tipo 1, cru`;
      const cookedBeans = `${runTag} Feijão, preto, cozido`;

      beforeAll(async () => {
        for (const name of [cookedRice, rawRice, cookedBeans]) await save({ name });
      });

      test.each([
        ["words apart from each other", "arroz cozido", [cookedRice]],
        ["words in another order", "cozido arroz", [cookedRice]],
        ["words separated by many spaces", "arroz   cozido", [cookedRice]],
        ["parts of words", "arr coz", [cookedRice]],
        ["words without their accents", "COZIDO feijao", [cookedBeans]],
        ["a word shared by many names", "cozido", [cookedBeans, cookedRice]],
        ["a word that no name has", "arroz integral", []],
        ["a wildcard taken literally", "arroz %", []],
      ])("Should find names by %s", async (_case, words, expected) => {
        const { items, total } = await repository.getItems({
          page: 1,
          limit: 10,
          search: `${words} ${runTag}`,
          sort: NEWEST_FIRST,
        });

        expect(items.map((item) => item.getName())).toEqual(expected);
        expect(total).toBe(expected.length);
      });
    });

    test("Should count only the matching items and paginate them", async () => {
      const searchMealType = uniqueName("page");
      const first = await save({ name: `${searchMealType} A` });
      const second = await save({ name: `${searchMealType} B` });

      const page = (pageNumber: number) =>
        repository.getItems({
          page: pageNumber,
          limit: 1,
          search: searchMealType.toUpperCase(),
          sort: NEWEST_FIRST,
        });
      const page1 = await page(1);
      const page2 = await page(2);
      const page3 = await page(3);

      expect(page1.total).toBe(2);
      expect(page1.items.map((item) => item.getId())).toEqual([second.itemId]);
      expect(page2.items.map((item) => item.getId())).toEqual([first.itemId]);
      expect(page3.items).toEqual([]);
    });

    describe("sorting", () => {
      const sortMealType = `${runTag} Order`;

      beforeAll(async () => {
        for (const [name, calories] of [
          ["banana", 89],
          ["Árbol chili", 26],
          ["Apple", 96],
          ["Celery", 26],
        ] as const) {
          await save({ name: `${sortMealType} ${name}`, calories });
          await untilNextMillisecond();
        }
      });

      async function sortedNames(sort: ItemSort, page = 1, limit = 20) {
        const { items, total } = await repository.getItems({
          page,
          limit,
          search: sortMealType,
          sort,
        });
        return { names: items.map((item) => item.getName().slice(sortMealType.length + 1)), total };
      }

      test.each([
        [{ field: "name", order: "asc" }, ["Apple", "Árbol chili", "banana", "Celery"]],
        [{ field: "name", order: "desc" }, ["Celery", "banana", "Árbol chili", "Apple"]],
        [{ field: "calories", order: "asc" }, ["Celery", "Árbol chili", "banana", "Apple"]],
        [{ field: "calories", order: "desc" }, ["Apple", "banana", "Celery", "Árbol chili"]],
        [{ field: "createdAt", order: "asc" }, ["banana", "Árbol chili", "Apple", "Celery"]],
        [{ field: "createdAt", order: "desc" }, ["Celery", "Apple", "Árbol chili", "banana"]],
      ] as [ItemSort, string[]][])("Should sort by %p", async (sort, expected) => {
        expect((await sortedNames(sort)).names).toEqual(expected);
      });

      test("Should sort before paginating", async () => {
        expect(await sortedNames({ field: "name", order: "asc" }, 2, 2)).toEqual({
          names: ["banana", "Celery"],
          total: 4,
        });
      });
    });
  });
}
