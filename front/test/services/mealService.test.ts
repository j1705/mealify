import { afterEach, describe, expect, test, vi } from "vitest";
import { API_BASE_PATH } from "../../src/config";
import {
  createMeal,
  getDailyTotals,
  getDailyTotalsInRange,
  listMeals,
  updateMeal,
} from "../../src/services/mealService";

const emptyPage = { data: [], pagination: { page: 1, limit: 8, total: 0, totalPages: 0 } };

const lunch = {
  mealTypeId: 3,
  description: "Post-workout",
  date: "2026-11-21",
  items: [{ itemId: 1, quantity: 100 }],
  recipes: [],
};

describe("mealService", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test.each([
    ["creates", () => createMeal({ ...lunch, description: " Post-workout " })],
    ["updates", () => updateMeal(1, { ...lunch, description: " Post-workout " })],
  ])("%s a meal sending the meal type and the trimmed description", async (_action, send) => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ mealId: 1 })));
    vi.stubGlobal("fetch", fetchMock);

    await send();

    const body = JSON.parse(fetchMock.mock.calls[0]?.[1]?.body as string);
    expect(body).toEqual(lunch);
  });

  test.each([
    ["creates", () => createMeal({ ...lunch, description: "   " })],
    ["updates", () => updateMeal(1, { ...lunch, description: "   " })],
  ])("%s a meal leaving a blank description out", async (_action, send) => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ mealId: 1 })));
    vi.stubGlobal("fetch", fetchMock);

    await send();

    const body = JSON.parse(fetchMock.mock.calls[0]?.[1]?.body as string);
    expect(body).not.toHaveProperty("description");
  });

  test("lists a page of meals filtered by the meal type and the date", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(emptyPage)));
    vi.stubGlobal("fetch", fetchMock);
    const controller = new AbortController();

    await listMeals({ mealTypeId: 3, page: 2, limit: 8, date: "2026-11-21" }, controller.signal);

    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe(`${API_BASE_PATH}/meals?page=2&limit=8&mealTypeId=3&date=2026-11-21`);
    expect(init).toMatchObject({ signal: controller.signal });
  });

  test("asks the API for the totals of a day", async () => {
    const totals = {
      date: "2026-11-22",
      mealCount: 3,
      calories: 1800,
      macronutrients: { protein: 120, carbohydrate: 200, fat: 60 },
      fiber: { amount: 0, itemsWithoutData: 0 },
    };
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(totals)));
    vi.stubGlobal("fetch", fetchMock);
    const controller = new AbortController();

    const answer = await getDailyTotals("2026-11-22", controller.signal);

    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe(`${API_BASE_PATH}/meals/totals?date=2026-11-22`);
    expect(init).toMatchObject({ signal: controller.signal });
    expect(answer).toEqual(totals);
  });

  test("asks the API for the totals of each day of a range", async () => {
    const days = [
      {
        date: "2026-12-14",
        mealCount: 1,
        calories: 450,
        macronutrients: { protein: 30, carbohydrate: 40, fat: 10 },
        fiber: { amount: 0, itemsWithoutData: 0 },
      },
      {
        date: "2026-12-15",
        mealCount: 0,
        calories: 0,
        macronutrients: { protein: 0, carbohydrate: 0, fat: 0 },
        fiber: { amount: 0, itemsWithoutData: 0 },
      },
    ];
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(days)));
    vi.stubGlobal("fetch", fetchMock);
    const controller = new AbortController();

    const answer = await getDailyTotalsInRange("2026-12-14", "2026-12-15", controller.signal);

    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe(`${API_BASE_PATH}/meals/daily-totals?from=2026-12-14&to=2026-12-15`);
    expect(init).toMatchObject({ signal: controller.signal });
    expect(answer).toEqual(days);
  });

  test("leaves missing filters out", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(emptyPage)));
    vi.stubGlobal("fetch", fetchMock);

    await listMeals({ page: 1, limit: 4 });

    expect(fetchMock.mock.calls[0]?.[0]).toBe(`${API_BASE_PATH}/meals?page=1&limit=4`);
  });
});
