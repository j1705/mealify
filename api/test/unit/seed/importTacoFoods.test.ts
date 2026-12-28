import importTacoFoods from "../../../db/seeds/importTacoFoods";
import { seedItems } from "../../../db/seeds/items";
import { TacoFood } from "../../../db/taco/parseTacoRow";
import { ItemListQuery } from "../../../src/application/query/ItemListQuery";
import Item from "../../../src/domain/entity/Item";
import SystemClock from "../../../src/infra/clock/SystemClock";
import ItemRepositoryMemory from "../../doubles/ItemRepositoryMemory";

const RICE: TacoFood = {
  code: 3,
  name: "Arroz, tipo 1, cozido",
  group: "Cereais e derivados",
  calories: 128,
  protein: 2.5,
  carbohydrate: 28.1,
  fat: 0.2,
  fiber: 1.6,
};
const STEW: TacoFood = {
  code: 548,
  name: "Sarapatel",
  group: "Alimentos preparados",
  calories: 123,
  protein: 18.5,
  carbohydrate: 1.1,
  fat: 4.4,
  fiber: null,
};
const ALL_BY_NAME: ItemListQuery = {
  page: 1,
  limit: 100,
  sort: { field: "name", order: "asc" },
};

describe("importTacoFoods", () => {
  const clock = new SystemClock();
  let repository: ItemRepositoryMemory;

  beforeEach(() => {
    repository = new ItemRepositoryMemory();
  });

  test("Should create an item measured in grams for each food", async () => {
    const { created, skipped } = await importTacoFoods(repository, clock, [RICE, STEW]);

    expect(created).toEqual([RICE.name, STEW.name]);
    expect(skipped).toEqual([]);
    const { items } = await repository.getItems(ALL_BY_NAME);
    expect(items.map((item) => [item.getTacoCode(), item.getUnit(), item.getFiber()])).toEqual([
      [3, "g", 1.6],
      [548, "g", null],
    ]);
    expect(items[0]!.getCalories()).toBe(128);
    expect(items[0]!.getMacronutrients()).toEqual({ protein: 2.5, carbohydrate: 28.1, fat: 0.2 });
  });

  test("Should create nothing when it runs again", async () => {
    await importTacoFoods(repository, clock, [RICE, STEW]);

    const { created, skipped } = await importTacoFoods(repository, clock, [RICE, STEW]);

    expect(created).toEqual([]);
    expect(skipped).toEqual([RICE.name, STEW.name]);
  });

  test("Should not duplicate a food the seed has under a simpler name", async () => {
    await seedItems(repository, clock);

    expect((await importTacoFoods(repository, clock, [RICE])).skipped).toEqual([RICE.name]);
  });

  test("Should not overwrite an item registered by a user with the same name", async () => {
    const { itemId } = await repository.saveItem(
      Item.create({ ...STEW, unit: "g", calories: 999 }, clock.now()),
    );

    expect((await importTacoFoods(repository, clock, [STEW])).skipped).toEqual([STEW.name]);
    expect((await repository.getItemById(itemId))?.getCalories()).toBe(999);
  });
});
