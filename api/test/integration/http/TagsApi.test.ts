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

  test("GET /tags answers 401 without a session", async () => {
    const response = await api.request("GET", "/tags", undefined, NO_SESSION);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ message: "Authentication required" });
  });
});
