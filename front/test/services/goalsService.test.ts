import { afterEach, describe, expect, test, vi } from "vitest";
import { API_BASE_PATH } from "../../src/config";
import { getGoals, updateGoals } from "../../src/services/goalsService";

const goals = { calories: 2000, protein: 130, carbohydrate: null, fat: 65, fiber: 30 };

describe("goalsService", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("asks the API for the daily goals of the user", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(goals)));
    vi.stubGlobal("fetch", fetchMock);
    const controller = new AbortController();

    const answer = await getGoals(controller.signal);

    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe(`${API_BASE_PATH}/goals`);
    expect(init).toMatchObject({ signal: controller.signal });
    expect(answer).toEqual(goals);
  });

  test("replaces the daily goals of the user and answers the saved ones", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(goals)));
    vi.stubGlobal("fetch", fetchMock);

    const answer = await updateGoals(goals);

    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe(`${API_BASE_PATH}/goals`);
    expect(init).toMatchObject({ method: "PUT" });
    expect(JSON.parse(init.body as string)).toEqual(goals);
    expect(answer).toEqual(goals);
  });

  test("translates a refused goal", async () => {
    const refusal = { message: "Invalid fat goal" };
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(JSON.stringify(refusal), { status: 422 })),
    );

    await expect(updateGoals(goals)).rejects.toThrow("Meta de gorduras inválida.");
  });
});
