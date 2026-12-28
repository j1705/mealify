import { NO_SESSION, startTestApi, TestApi } from "./testApi";

const NO_GOALS = { calories: null, protein: null, carbohydrate: null, fat: null, fiber: null };

describe("Goals API", () => {
  let api: TestApi;

  beforeAll(async () => {
    api = await startTestApi();
  });

  afterAll(async () => {
    await api.stop();
  });

  test("GET /goals answers no goals for a user who never set them", async () => {
    const me = await api.registerUser();

    const response = await api.request("GET", "/goals", undefined, me.cookie);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(NO_GOALS);
  });

  test("PUT /goals saves the goals of the user, apart from the goals of others", async () => {
    const me = await api.registerUser();
    const other = await api.registerUser();
    const goals = { calories: 2000, protein: 97.5, carbohydrate: 250, fat: null, fiber: null };

    const saved = await api.request("PUT", "/goals", goals, me.cookie);

    expect(saved.status).toBe(200);
    expect(saved.body).toEqual(goals);
    expect((await api.request("GET", "/goals", undefined, me.cookie)).body).toEqual(goals);
    expect((await api.request("GET", "/goals", undefined, other.cookie)).body).toEqual(NO_GOALS);
  });

  test("PUT /goals replaces the goals, a missing one becoming no goal", async () => {
    const me = await api.registerUser();
    await api.request(
      "PUT",
      "/goals",
      { calories: 2000, protein: 130, carbohydrate: 250, fat: 65, fiber: 30 },
      me.cookie,
    );

    const replaced = await api.request("PUT", "/goals", { protein: 140 }, me.cookie);

    expect(replaced.body).toEqual({ ...NO_GOALS, protein: 140 });
    expect((await api.request("GET", "/goals", undefined, me.cookie)).body).toEqual({
      ...NO_GOALS,
      protein: 140,
    });
  });

  test.each([
    [{ calories: 0 }, "Invalid calories goal"],
    [{ protein: "130" }, "Invalid protein goal"],
    [{ carbohydrate: 2001 }, "Invalid carbohydrate goal"],
    [{ fat: -1 }, "Invalid fat goal"],
    [{ fiber: 2001 }, "Invalid fiber goal"],
  ])("PUT /goals answers 422 for %p", async (goals, message) => {
    const me = await api.registerUser();

    const response = await api.request("PUT", "/goals", goals, me.cookie);

    expect(response.status).toBe(422);
    expect(response.body).toEqual({ message });
  });

  test("PUT /goals answers 400 for a body that is not an object", async () => {
    const me = await api.registerUser();

    const response = await api.request("PUT", "/goals", [2000], me.cookie);

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ message: "Goals must be an object" });
  });

  test.each(["GET", "PUT"])("%s /goals answers 401 without a session", async (method) => {
    const body = method === "GET" ? undefined : {};
    const response = await api.request(method, "/goals", body, NO_SESSION);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ message: "Authentication required" });
  });
});
