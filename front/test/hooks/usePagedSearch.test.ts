import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { usePagedSearch } from "../../src/hooks/usePagedSearch";
import type { Paginated } from "../../src/types/Pagination";

function pageOf(names: string[], total = names.length): Paginated<string> {
  return { data: names, pagination: { page: 1, limit: 10, total, totalPages: 1 } };
}

async function flush() {
  await act(async () => {});
}

describe("usePagedSearch", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test("loads the first page right away and exposes it", async () => {
    const fetchPage = vi.fn().mockResolvedValue(pageOf(["Lunch"], 9));

    const { result } = renderHook(() =>
      usePagedSearch(fetchPage, { search: "", page: 1, limit: 10 }),
    );
    expect(result.current.loading).toBe(true);
    await flush();

    expect(fetchPage).toHaveBeenCalledWith(
      { search: "", page: 1, limit: 10 },
      expect.any(AbortSignal),
    );
    expect(result.current).toMatchObject({
      items: ["Lunch"],
      total: 9,
      searchedTerm: "",
      loading: false,
      error: null,
    });
  });

  test("waits for the user to stop typing before searching the trimmed term", async () => {
    const fetchPage = vi.fn().mockResolvedValue(pageOf([]));
    const { rerender, result } = renderHook(
      ({ search }) => usePagedSearch(fetchPage, { search, page: 1, limit: 10 }),
      { initialProps: { search: "" } },
    );
    await flush();

    rerender({ search: " lun " });
    expect(result.current.loading).toBe(true);
    await act(async () => vi.advanceTimersByTime(299));
    expect(fetchPage).toHaveBeenCalledTimes(1);

    await act(async () => vi.advanceTimersByTime(1));
    await flush();

    expect(fetchPage).toHaveBeenLastCalledWith(
      { search: "lun", page: 1, limit: 10 },
      expect.any(AbortSignal),
    );
    expect(result.current.searchedTerm).toBe("lun");
  });
});
