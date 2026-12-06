import { insertTestUserMealType } from "../testUsers";
import { NO_SESSION, startTestApi, TestApi, uniqueSuffix } from "./testApi";

describe("Meal types API", () => {
  let api: TestApi;

  beforeAll(async () => {
    api = await startTestApi();
  });

  afterAll(async () => {
    await api.stop();
  });

  test("GET /meal-types lists the system meal types and the user's own meal types, not the meal types of others", async () => {
    const me = await api.registerUser();
    const other = await api.registerUser();
    const preWorkoutId = await insertTestUserMealType(api.connection, me.userId, "Pré-treino");
    await insertTestUserMealType(api.connection, other.userId, "Madrugada");

    const response = await api.request("GET", "/meal-types", undefined, me.cookie);

    expect(response.status).toBe(200);
    expect(response.body.map((mealType: { name: string }) => mealType.name)).toEqual([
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

  test("POST /meal-types creates a meal type of the user, listed only for them", async () => {
    const me = await api.registerUser();
    const other = await api.registerUser();

    const created = await api.request("POST", "/meal-types", { name: " Pós-treino " }, me.cookie);

    expect(created.status).toBe(201);
    expect(created.body).toEqual({
      id: expect.any(Number),
      name: "Pós-treino",
      system: false,
      position: null,
    });
    const mine = await api.request("GET", "/meal-types", undefined, me.cookie);
    const theirs = await api.request("GET", "/meal-types", undefined, other.cookie);
    expect(mine.body.at(-1)).toEqual(created.body);
    expect(theirs.body.map((mealType: { id: number }) => mealType.id)).not.toContain(
      created.body.id,
    );
  });

  test.each([
    ["a system meal type name", "ALMOCO", 409, "Meal type already registered"],
    ["no name", undefined, 422, "Meal type name is required."],
    ["a too short name", "A", 422, "Meal type name must be at least 2 characters long."],
  ])("POST /meal-types with %s answers %i", async (_case, name, status, message) => {
    const response = await api.request("POST", "/meal-types", { name });

    expect(response.status).toBe(status);
    expect(response.body).toEqual({ message });
  });

  test("GET /meal-types answers 401 without a session", async () => {
    const response = await api.request("GET", "/meal-types", undefined, NO_SESSION);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ message: "Authentication required" });
  });

  async function createMealType(name: string, cookie?: string): Promise<number> {
    const response = await api.request("POST", "/meal-types", { name }, cookie);
    return response.body.id;
  }

  async function createMealOfType(mealTypeId: number): Promise<number> {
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
      mealTypeId,
      date: "2026-01-15",
      items: [{ itemId: item.body.itemId, quantity: 1 }],
    });
    api.trackMeal(meal.body.mealId);
    return meal.body.mealId;
  }

  test("PUT /meal-types/:mealTypeId renames the meal type, and the meals using it show the new name", async () => {
    const mealTypeId = await createMealType(`Lanchinho ${uniqueSuffix()}`);
    const mealId = await createMealOfType(mealTypeId);

    const renamed = await api.request("PUT", `/meal-types/${mealTypeId}`, { name: " Pré-treino " });

    expect(renamed.status).toBe(200);
    expect(renamed.body).toEqual({
      id: mealTypeId,
      name: "Pré-treino",
      system: false,
      position: null,
    });
    const meal = await api.request("GET", `/meals/${mealId}`);
    expect(meal.body.mealType).toEqual({ id: mealTypeId, name: "Pré-treino" });
  });

  test("DELETE /meal-types/:mealTypeId refuses a meal type in use, and deletes it once no meal uses it", async () => {
    const mealTypeId = await createMealType(`Ceia leve ${uniqueSuffix()}`);
    const mealId = await createMealOfType(mealTypeId);

    const inUse = await api.request("DELETE", `/meal-types/${mealTypeId}`);
    expect(inUse.status).toBe(409);
    expect(inUse.body).toEqual({ message: "Meal type is used in a meal" });

    await api.request("DELETE", `/meals/${mealId}`);
    const deleted = await api.request("DELETE", `/meal-types/${mealTypeId}`);

    expect(deleted.status).toBe(200);
    expect(deleted.body).toEqual({ message: "Meal type deleted!" });
    const mealTypes = await api.request("GET", "/meal-types");
    expect(mealTypes.body.map((mealType: { id: number }) => mealType.id)).not.toContain(mealTypeId);
  });

  test.each([
    ["a system meal type name", "jantar", 409, "Meal type already registered"],
    ["no name", undefined, 422, "Meal type name is required."],
  ])("PUT /meal-types/:mealTypeId with %s answers %i", async (_case, name, status, message) => {
    const mealTypeId = await createMealType(`Pós-treino ${uniqueSuffix()}`);

    const response = await api.request("PUT", `/meal-types/${mealTypeId}`, { name });

    expect(response.status).toBe(status);
    expect(response.body).toEqual({ message });
  });

  test.each(["PUT", "DELETE"])(
    "%s /meal-types/:mealTypeId answers 404 for a system meal type or a meal type of another user",
    async (method) => {
      const other = await api.registerUser();
      const othersMealTypeId = await createMealType(`Madrugada ${uniqueSuffix()}`, other.cookie);
      const lunchMealTypeId = await api.systemMealTypeId("Almoço");

      for (const mealTypeId of [lunchMealTypeId, othersMealTypeId]) {
        const response = await api.request(method, `/meal-types/${mealTypeId}`, {
          name: "Outro nome",
        });

        expect(response.status).toBe(404);
        expect(response.body).toEqual({ message: "Meal type not found" });
      }
    },
  );

  test.each(["PUT", "DELETE"])(
    "%s /meal-types/:mealTypeId answers 401 without a session",
    async (method) => {
      const response = await api.request(
        method,
        "/meal-types/1",
        { name: "Outro nome" },
        NO_SESSION,
      );

      expect(response.status).toBe(401);
    },
  );
});
