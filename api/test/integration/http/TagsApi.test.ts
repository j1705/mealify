import { insertTestUserTag } from "../testUsers";
import { NO_SESSION, startTestApi, TestApi } from "./testApi";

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
});
