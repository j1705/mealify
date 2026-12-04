import { afterEach, describe, expect, test, vi } from "vitest";
import { API_URL } from "../../src/config";
import { listTags } from "../../src/services/tagService";
import { visibleTags } from "../tagFixtures";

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
});
