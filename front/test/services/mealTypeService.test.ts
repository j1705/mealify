import { afterEach, describe, expect, test, vi } from "vitest";
import { API_BASE_PATH } from "../../src/config";
import {
  createMealType,
  deleteMealType,
  listMealTypes,
  updateMealType,
} from "../../src/services/mealTypeService";
import { preWorkoutMealType, visibleMealTypes } from "../mealTypeFixtures";

describe("mealTypeService", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("lists the meal types the user can pick", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(visibleMealTypes)));
    vi.stubGlobal("fetch", fetchMock);
    const controller = new AbortController();

    const mealTypes = await listMealTypes(controller.signal);

    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe(`${API_BASE_PATH}/meal-types`);
    expect(init).toMatchObject({ signal: controller.signal });
    expect(mealTypes).toEqual(visibleMealTypes);
  });

  test("creates a meal type sending the trimmed name and answers it", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(preWorkoutMealType)));
    vi.stubGlobal("fetch", fetchMock);

    const mealType = await createMealType("  Pré-treino ");

    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe(`${API_BASE_PATH}/meal-types`);
    expect(init).toMatchObject({ method: "POST" });
    expect(JSON.parse(init?.body as string)).toEqual({ name: "Pré-treino" });
    expect(mealType).toEqual(preWorkoutMealType);
  });

  test("explains a repeated name", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ message: "Meal type already registered" }), {
          status: 409,
        }),
      ),
    );

    await expect(createMealType("Almoço")).rejects.toThrow("Já existe um tipo com esse nome.");
  });

  test("renames a meal type sending the trimmed name and answers it", async () => {
    const renamed = { ...preWorkoutMealType, name: "Pós-treino" };
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(renamed)));
    vi.stubGlobal("fetch", fetchMock);

    const mealType = await updateMealType(preWorkoutMealType.id, "  Pós-treino ");

    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe(`${API_BASE_PATH}/meal-types/${preWorkoutMealType.id}`);
    expect(init).toMatchObject({ method: "PUT" });
    expect(JSON.parse(init?.body as string)).toEqual({ name: "Pós-treino" });
    expect(mealType).toEqual(renamed);
  });

  test("deletes a meal type", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify({ message: "Meal type deleted!" })));
    vi.stubGlobal("fetch", fetchMock);

    await deleteMealType(preWorkoutMealType.id);

    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe(`${API_BASE_PATH}/meal-types/${preWorkoutMealType.id}`);
    expect(init).toMatchObject({ method: "DELETE" });
  });

  test("explains that a meal type in use cannot be deleted", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          new Response(JSON.stringify({ message: "Meal type is used in a meal" }), { status: 409 }),
        ),
    );

    await expect(deleteMealType(preWorkoutMealType.id)).rejects.toThrow(
      "Esse tipo é usado por refeições e não pode ser excluído.",
    );
  });
});
