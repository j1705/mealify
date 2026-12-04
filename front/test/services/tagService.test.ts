import { afterEach, describe, expect, test, vi } from "vitest";
import { API_URL } from "../../src/config";
import { createTag, listTags } from "../../src/services/tagService";
import { preWorkoutTag, visibleTags } from "../tagFixtures";

describe("tagService", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("lists the tags the user can pick", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(visibleTags)));
    vi.stubGlobal("fetch", fetchMock);
    const controller = new AbortController();

    const tags = await listTags(controller.signal);

    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe(`${API_URL}/tags`);
    expect(init).toMatchObject({ signal: controller.signal });
    expect(tags).toEqual(visibleTags);
  });

  test("creates a tag sending the trimmed name and answers it", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(preWorkoutTag)));
    vi.stubGlobal("fetch", fetchMock);

    const tag = await createTag("  Pré-treino ");

    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe(`${API_URL}/tags`);
    expect(init).toMatchObject({ method: "POST" });
    expect(JSON.parse(init?.body as string)).toEqual({ name: "Pré-treino" });
    expect(tag).toEqual(preWorkoutTag);
  });

  test("explains a repeated name", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          new Response(JSON.stringify({ message: "Tag already registered" }), { status: 409 }),
        ),
    );

    await expect(createTag("Almoço")).rejects.toThrow("Já existe uma tag com esse nome.");
  });
});
