import { readFileSync } from "node:fs";
import SystemClock from "../../../src/infra/clock/SystemClock";
import { ITEMS, seedItems, toCreateItemProps } from "../../../db/seeds/items";
import { TACO_CSV_PATH, parseTacoCsv } from "../../../db/taco/tacoCsv";
import Item from "../../../src/domain/entity/Item";
import ItemRepositoryMemory from "../../doubles/ItemRepositoryMemory";

describe("seedItems", () => {
  test("Every seed item should be a valid Item", () => {
    for (const seedItem of ITEMS) {
      expect(() => Item.create(toCreateItemProps(seedItem), new Date())).not.toThrow();
    }
  });

  test("Seed item names should be unique (case-insensitive)", () => {
    const names = ITEMS.map(([name]) => name.toLowerCase());
    expect(new Set(names).size).toBe(names.length);
  });

  test("Should seed the fiber of each item", () => {
    const fiberOf = (name: string) =>
      toCreateItemProps(ITEMS.find(([itemName]) => itemName === name)!).fiber;

    expect(fiberOf("Feijão carioca cozido")).toBe(8.5);
    expect(fiberOf("Leite integral")).toBe(0);
  });

  test("Should give the items that come from TACO their code", async () => {
    const repository = new ItemRepositoryMemory();
    await seedItems(repository, new SystemClock());
    const tacoCodeOf = async (search: string) => {
      const { items } = await repository.getItems({
        page: 1,
        limit: 1,
        search,
        sort: { field: "name", order: "asc" },
      });
      return items[0]?.getTacoCode();
    };

    expect(await tacoCodeOf("Arroz branco cozido")).toBe(3);
    expect(await tacoCodeOf("Leite integral")).toBeNull();
  });

  test("Should have the same nutrients as the TACO food of the same code", () => {
    const foods = new Map(
      parseTacoCsv(readFileSync(TACO_CSV_PATH, "utf8")).map((food) => [food.code, food]),
    );
    const fromTaco = ITEMS.filter((seedItem) => seedItem.at(-1) !== null);

    expect(fromTaco).toHaveLength(32);
    for (const seedItem of fromTaco) {
      const { calories, protein, carbohydrate, fat, fiber } = toCreateItemProps(seedItem);
      expect(foods.get(seedItem.at(-1) as number)).toMatchObject({
        calories,
        protein,
        carbohydrate,
        fat,
        fiber,
      });
    }
  });

  test("Should create all items on an empty repository", async () => {
    const repository = new ItemRepositoryMemory();
    const { created, skipped } = await seedItems(repository, new SystemClock());
    expect(created).toHaveLength(ITEMS.length);
    expect(skipped).toHaveLength(0);
  });

  test("Should skip items already registered, so it can run more than once", async () => {
    const repository = new ItemRepositoryMemory();
    await repository.saveItem(Item.create(toCreateItemProps(ITEMS[0]!), new Date()));

    const first = await seedItems(repository, new SystemClock());
    expect(first.skipped).toEqual([ITEMS[0]![0]]);
    expect(first.created).toHaveLength(ITEMS.length - 1);

    const second = await seedItems(repository, new SystemClock());
    expect(second.created).toHaveLength(0);
    expect(second.skipped).toHaveLength(ITEMS.length);
  });
});
