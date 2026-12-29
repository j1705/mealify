import { afterEach, describe, expect, test, vi } from "vitest";
import { API_BASE_PATH } from "../../src/config";
import {
  createRecipe,
  deleteRecipe,
  getRecipe,
  listRecipes,
  updateRecipe,
} from "../../src/services/recipeService";
import { beanPot, pageOf } from "../recipeFixtures";

function stubFetch(status: number, body: unknown) {
  const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

const input = { name: "  Bean pot ", servings: 8, items: [{ itemId: 3, quantity: 1200 }] };

describe("recipeService", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("lists a page with the trimmed search", async () => {
    const fetchMock = stubFetch(200, pageOf(beanPot));

    const { data } = await listRecipes({ search: " bean ", page: 2, limit: 8 });

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      `${API_BASE_PATH}/recipes?page=2&limit=8&search=bean`,
    );
    expect(data).toEqual([beanPot]);
  });

  test("leaves a blank search out", async () => {
    const fetchMock = stubFetch(200, pageOf());

    await listRecipes({ search: "  ", page: 1, limit: 8 });

    expect(fetchMock.mock.calls[0]?.[0]).toBe(`${API_BASE_PATH}/recipes?page=1&limit=8`);
  });

  test("gets a recipe", async () => {
    const fetchMock = stubFetch(200, beanPot);

    expect(await getRecipe(7)).toEqual(beanPot);
    expect(fetchMock.mock.calls[0]?.[0]).toBe(`${API_BASE_PATH}/recipes/7`);
  });

  test.each([
    ["creates", "POST", "/recipes", () => createRecipe(input)],
    ["updates", "PUT", "/recipes/7", () => updateRecipe(7, input)],
  ])("%s a recipe sending the trimmed name", async (_action, method, path, send) => {
    const fetchMock = stubFetch(200, { recipeId: 7 });

    await send();

    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe(API_BASE_PATH + path);
    expect(init?.method).toBe(method);
    expect(JSON.parse(init?.body as string)).toEqual({ ...input, name: "Bean pot" });
  });

  test("deletes a recipe", async () => {
    const fetchMock = stubFetch(200, { message: "Recipe deleted!" });

    await deleteRecipe(7);

    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe(`${API_BASE_PATH}/recipes/7`);
    expect(init?.method).toBe("DELETE");
  });

  test("explains that the name is taken", async () => {
    stubFetch(409, { message: "Recipe already registered" });

    await expect(createRecipe(input)).rejects.toThrow("Você já tem uma receita com esse nome.");
  });
});
