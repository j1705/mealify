import { insertTestUserTag } from "../testUsers";
import { NO_SESSION, startTestApi, TestApi, uniqueSuffix } from "./testApi";

describe("Tags API", () => {
  let api: TestApi;

  beforeAll(async () => {
    api = await startTestApi();
  });

  afterAll(async () => {
    await api.stop();
  });

  test("GET /tags lists the system tags and the user's own tags, not the tags of others", async () => {
    const me = await api.registerUser();
    const other = await api.registerUser();
    const preWorkoutId = await insertTestUserTag(api.connection, me.userId, "Pré-treino");
    await insertTestUserTag(api.connection, other.userId, "Madrugada");

    const response = await api.request("GET", "/tags", undefined, me.cookie);

    expect(response.status).toBe(200);
    expect(response.body.map((tag: { name: string }) => tag.name)).toEqual([
      "Café da manhã",
      "Lanche da manhã",
      "Almoço",
      "Lanche da tarde",
      "Jantar",
      "Ceia",
      "Pré-treino",
    ]);
    expect(response.body[2]).toEqual({
      id: expect.any(Number),
      name: "Almoço",
      system: true,
      position: 3,
    });
    expect(response.body[6]).toEqual({
      id: preWorkoutId,
      name: "Pré-treino",
      system: false,
      position: null,
    });
  });

  test("POST /tags creates a tag of the user, listed only for them", async () => {
    const me = await api.registerUser();
    const other = await api.registerUser();

    const created = await api.request("POST", "/tags", { name: " Pós-treino " }, me.cookie);

    expect(created.status).toBe(201);
    expect(created.body).toEqual({
      id: expect.any(Number),
      name: "Pós-treino",
      system: false,
      position: null,
    });
    const mine = await api.request("GET", "/tags", undefined, me.cookie);
    const theirs = await api.request("GET", "/tags", undefined, other.cookie);
    expect(mine.body.at(-1)).toEqual(created.body);
    expect(theirs.body.map((tag: { id: number }) => tag.id)).not.toContain(created.body.id);
  });

  test.each([
    ["a system tag name", "ALMOCO", 409, "Tag already registered"],
    ["no name", undefined, 422, "Tag name is required."],
    ["a too short name", "A", 422, "Tag name must be at least 2 characters long."],
  ])("POST /tags with %s answers %i", async (_case, name, status, message) => {
    const response = await api.request("POST", "/tags", { name });

    expect(response.status).toBe(status);
    expect(response.body).toEqual({ message });
  });

  test("GET /tags answers 401 without a session", async () => {
    const response = await api.request("GET", "/tags", undefined, NO_SESSION);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ message: "Authentication required" });
  });

  async function createTag(name: string, cookie?: string): Promise<number> {
    const response = await api.request("POST", "/tags", { name }, cookie);
    return response.body.id;
  }

  async function createMealTagged(tagId: number): Promise<number> {
    const item = await api.request("POST", "/items", {
      name: `Banana ${uniqueSuffix()}`,
      unit: "unit",
      calories: 90,
      protein: 1,
      carbohydrate: 23,
      fat: 0.3,
    });
    api.trackItem(item.body.itemId);
    const meal = await api.request("POST", "/meals", {
      tagId,
      date: "2026-01-15",
      items: [{ itemId: item.body.itemId, quantity: 1 }],
    });
    api.trackMeal(meal.body.mealId);
    return meal.body.mealId;
  }

  test("PUT /tags/:tagId renames the tag, and the meals using it show the new name", async () => {
    const tagId = await createTag(`Lanchinho ${uniqueSuffix()}`);
    const mealId = await createMealTagged(tagId);

    const renamed = await api.request("PUT", `/tags/${tagId}`, { name: " Pré-treino " });

    expect(renamed.status).toBe(200);
    expect(renamed.body).toEqual({ id: tagId, name: "Pré-treino", system: false, position: null });
    const meal = await api.request("GET", `/meals/${mealId}`);
    expect(meal.body.tag).toEqual({ id: tagId, name: "Pré-treino" });
  });

  test("DELETE /tags/:tagId refuses a tag in use, and deletes it once no meal uses it", async () => {
    const tagId = await createTag(`Ceia leve ${uniqueSuffix()}`);
    const mealId = await createMealTagged(tagId);

    const inUse = await api.request("DELETE", `/tags/${tagId}`);
    expect(inUse.status).toBe(409);
    expect(inUse.body).toEqual({ message: "Tag is used in a meal" });

    await api.request("DELETE", `/meals/${mealId}`);
    const deleted = await api.request("DELETE", `/tags/${tagId}`);

    expect(deleted.status).toBe(200);
    expect(deleted.body).toEqual({ message: "Tag deleted!" });
    const tags = await api.request("GET", "/tags");
    expect(tags.body.map((tag: { id: number }) => tag.id)).not.toContain(tagId);
  });

  test.each([
    ["a system tag name", "jantar", 409, "Tag already registered"],
    ["no name", undefined, 422, "Tag name is required."],
  ])("PUT /tags/:tagId with %s answers %i", async (_case, name, status, message) => {
    const tagId = await createTag(`Pós-treino ${uniqueSuffix()}`);

    const response = await api.request("PUT", `/tags/${tagId}`, { name });

    expect(response.status).toBe(status);
    expect(response.body).toEqual({ message });
  });

  test.each(["PUT", "DELETE"])(
    "%s /tags/:tagId answers 404 for a system tag or a tag of another user",
    async (method) => {
      const other = await api.registerUser();
      const othersTagId = await createTag(`Madrugada ${uniqueSuffix()}`, other.cookie);
      const lunchTagId = await api.systemTagId("Almoço");

      for (const tagId of [lunchTagId, othersTagId]) {
        const response = await api.request(method, `/tags/${tagId}`, { name: "Outro nome" });

        expect(response.status).toBe(404);
        expect(response.body).toEqual({ message: "Tag not found" });
      }
    },
  );

  test.each(["PUT", "DELETE"])("%s /tags/:tagId answers 401 without a session", async (method) => {
    const response = await api.request(method, "/tags/1", { name: "Outro nome" }, NO_SESSION);

    expect(response.status).toBe(401);
  });
});
