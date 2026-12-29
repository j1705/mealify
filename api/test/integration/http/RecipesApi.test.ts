import { NO_SESSION, startTestApi, TestApi, uniqueSuffix } from "./testApi";

const UNKNOWN_ID = 2_000_000_000;

describe("Recipes API", () => {
  let api: TestApi;
  let breadId: number;

  async function createItem(name: string): Promise<number> {
    const response = await api.request("POST", "/items", {
      name: `${name} ${uniqueSuffix()}`,
      unit: "g",
      calories: 300,
      protein: 8,
      carbohydrate: 58,
      fat: 3,
      fiber: 2,
    });
    api.trackItem(response.body.itemId);
    return response.body.itemId;
  }

  const toast = () => ({
    name: `Toast ${uniqueSuffix()}`,
    servings: 2,
    items: [{ itemId: breadId, quantity: 100 }],
  });

  async function createRecipe(cookie?: string): Promise<number> {
    return (await api.request("POST", "/recipes", toast(), cookie)).body.recipeId;
  }

  beforeAll(async () => {
    api = await startTestApi();
    breadId = await createItem("Bread");
  });

  afterAll(async () => {
    await api.stop();
  });

  test("POST /recipes creates a recipe that GET /recipes/:recipeId answers", async () => {
    const recipe = toast();

    const created = await api.request("POST", "/recipes", recipe);

    expect(created.status).toBe(201);
    expect(created.body).toEqual({ message: "Recipe created!", recipeId: expect.any(Number) });
    const found = await api.request("GET", `/recipes/${created.body.recipeId}`);
    expect(found.status).toBe(200);
    expect(found.body).toEqual({
      id: created.body.recipeId,
      name: recipe.name,
      servings: 2,
      perServing: {
        calories: 150,
        macronutrients: { protein: 4, carbohydrate: 29, fat: 1.5 },
        fiber: { amount: 1, itemsWithoutData: 0 },
      },
      items: [
        { itemId: breadId, name: expect.stringContaining("Bread"), unit: "g", quantity: 100 },
      ],
    });
  });

  test("GET /recipes lists only the user's recipes, searching and paginating", async () => {
    const me = await api.registerUser();
    const recipeId = await createRecipe(me.cookie);
    await createRecipe();

    const found = await api.request("GET", "/recipes?search=toast&limit=5", undefined, me.cookie);
    const missed = await api.request("GET", "/recipes?search=pizza", undefined, me.cookie);

    expect(found.status).toBe(200);
    expect(found.body.data.map((recipe: { id: number }) => recipe.id)).toEqual([recipeId]);
    expect(found.body.pagination).toEqual({ page: 1, limit: 5, total: 1, totalPages: 1 });
    expect(missed.body.data).toEqual([]);
  });

  test("PUT /recipes/:recipeId updates the recipe", async () => {
    const recipeId = await createRecipe();
    const name = `French toast ${uniqueSuffix()}`;

    const updated = await api.request("PUT", `/recipes/${recipeId}`, {
      name,
      servings: 1,
      items: [{ itemId: breadId, quantity: 50 }],
    });

    expect(updated.status).toBe(200);
    expect(updated.body).toEqual({ message: "Recipe updated!", recipeId });
    const found = await api.request("GET", `/recipes/${recipeId}`);
    expect(found.body).toMatchObject({ name, servings: 1, perServing: { calories: 150 } });
  });

  test("DELETE /recipes/:recipeId deletes the recipe", async () => {
    const recipeId = await createRecipe();

    const deleted = await api.request("DELETE", `/recipes/${recipeId}`);

    expect(deleted.status).toBe(200);
    expect(deleted.body).toEqual({ message: "Recipe deleted!" });
    expect((await api.request("GET", `/recipes/${recipeId}`)).status).toBe(404);
  });

  test("DELETE /items/:itemId refuses an item used in a recipe until the recipe is gone", async () => {
    const itemId = await createItem("Honey");
    const { body } = await api.request("POST", "/recipes", {
      ...toast(),
      items: [{ itemId, quantity: 10 }],
    });

    const inUse = await api.request("DELETE", `/items/${itemId}`);
    expect(inUse.status).toBe(409);
    expect(inUse.body).toEqual({ message: "Item is used in a recipe" });

    await api.request("DELETE", `/recipes/${body.recipeId}`);
    expect((await api.request("DELETE", `/items/${itemId}`)).status).toBe(200);
  });

  test.each([
    ["items that are not a list", { items: "bread" }, 400, "Items must be an array"],
    ["an invalid item id", { items: [{ itemId: "1", quantity: 1 }] }, 400, "Invalid item id"],
    ["no items", { items: [] }, 422, "Recipe must have at least one item"],
    ["an unknown item", { items: [{ itemId: UNKNOWN_ID, quantity: 1 }] }, 404, "Item not found"],
    ["no servings", { servings: undefined }, 422, "Invalid servings"],
    ["no name", { name: undefined }, 422, "Name is required."],
  ])("POST and PUT /recipes with %s answer the error", async (_case, change, status, message) => {
    const recipeId = await createRecipe();

    for (const [method, path] of [
      ["POST", "/recipes"],
      ["PUT", `/recipes/${recipeId}`],
    ] as const) {
      const response = await api.request(method, path, { ...toast(), ...change });

      expect(response.status).toBe(status);
      expect(response.body).toEqual({ message });
    }
  });

  test("POST /recipes answers 409 for a name the user already has", async () => {
    const recipe = toast();
    await api.request("POST", "/recipes", recipe);

    const response = await api.request("POST", "/recipes", {
      ...recipe,
      name: recipe.name.toUpperCase(),
    });

    expect(response.status).toBe(409);
    expect(response.body).toEqual({ message: "Recipe already registered" });
  });

  test.each(["GET", "PUT", "DELETE"])(
    "%s /recipes/:recipeId answers 404 for a recipe of another user",
    async (method) => {
      const other = await api.registerUser();
      const recipeId = await createRecipe(other.cookie);

      const response = await api.request(
        method,
        `/recipes/${recipeId}`,
        method === "PUT" ? toast() : undefined,
      );

      expect(response.status).toBe(404);
      expect(response.body).toEqual({ message: "Recipe not found" });
    },
  );

  test.each([
    ["GET", "/recipes"],
    ["POST", "/recipes"],
    ["GET", "/recipes/1"],
    ["PUT", "/recipes/1"],
    ["DELETE", "/recipes/1"],
  ])("%s %s answers 401 without a session", async (method, path) => {
    const body = method === "GET" ? undefined : toast();

    expect((await api.request(method, path, body, NO_SESSION)).status).toBe(401);
  });
});
