import { act, renderHook } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import { usePagedList, type PagedQuery } from "../../src/hooks/usePagedList";
import type { Paginated } from "../../src/types/Pagination";

function pageOf(names: string[], total = names.length): Paginated<string> {
  return { data: names, pagination: { page: 1, limit: 10, total, totalPages: 1 } };
}

async function flush() {
  await act(async () => {});
}

describe("usePagedList", () => {
  test("loads the first page right away and tells which filter it answers", async () => {
    const fetchPage = vi.fn().mockResolvedValue(pageOf(["Lunch"], 9));

    const { result } = renderHook(() => usePagedList(fetchPage, { filter: 3, page: 1, limit: 10 }));
    expect(result.current).toMatchObject({ loading: true, loadedFilter: null });
    await flush();

    expect(fetchPage).toHaveBeenCalledWith(
      { filter: 3, page: 1, limit: 10 },
      expect.any(AbortSignal),
    );
    expect(result.current).toMatchObject({
      items: ["Lunch"],
      total: 9,
      loadedFilter: 3,
      loading: false,
      error: null,
    });
  });

  test("loads a new filter right away", async () => {
    const fetchPage = vi.fn().mockResolvedValue(pageOf([]));
    const { rerender, result } = renderHook(
      ({ filter }: { filter: number | undefined }) =>
        usePagedList(fetchPage, { filter, page: 1, limit: 10 }),
      { initialProps: { filter: undefined as number | undefined } },
    );
    await flush();

    rerender({ filter: 5 });
    await flush();

    expect(fetchPage).toHaveBeenLastCalledWith(
      { filter: 5, page: 1, limit: 10 },
      expect.any(AbortSignal),
    );
    expect(result.current.loadedFilter).toBe(5);
  });

  test("keeps showing the previous page while the next one loads", async () => {
    let resolveSecond!: (page: Paginated<string>) => void;
    const fetchPage = vi
      .fn()
      .mockResolvedValueOnce(pageOf(["Lunch"]))
      .mockReturnValueOnce(new Promise((resolve) => (resolveSecond = resolve)));
    const { rerender, result } = renderHook(
      ({ page }) => usePagedList(fetchPage, { filter: "", page, limit: 1 }),
      { initialProps: { page: 1 } },
    );
    await flush();

    rerender({ page: 2 });

    expect(result.current).toMatchObject({ loading: true, items: ["Lunch"] });
    await act(async () => resolveSecond(pageOf(["Dinner"])));
    expect(result.current).toMatchObject({ loading: false, items: ["Dinner"] });
  });

  test("aborts and ignores a request that was replaced", async () => {
    const signals: AbortSignal[] = [];
    let resolveFirst!: (page: Paginated<string>) => void;
    const fetchPage = vi.fn((_query: PagedQuery<string>, signal: AbortSignal) => {
      signals.push(signal);
      return signals.length === 1
        ? new Promise<Paginated<string>>((resolve) => (resolveFirst = resolve))
        : Promise.resolve(pageOf(["Dinner"]));
    });
    const { rerender, result } = renderHook(
      ({ page }) => usePagedList(fetchPage, { filter: "", page, limit: 1 }),
      { initialProps: { page: 1 } },
    );

    rerender({ page: 2 });
    await flush();
    await act(async () => resolveFirst(pageOf(["Lunch"])));

    expect(signals[0]?.aborted).toBe(true);
    expect(result.current.items).toEqual(["Dinner"]);
  });

  test("exposes the error and reloads on demand", async () => {
    const fetchPage = vi
      .fn()
      .mockRejectedValueOnce(new Error("Falhou"))
      .mockResolvedValueOnce(pageOf(["Lunch"]));
    const { result } = renderHook(() =>
      usePagedList(fetchPage, { filter: "", page: 1, limit: 10 }),
    );
    await flush();
    expect(result.current.error).toBe("Falhou");

    act(() => result.current.reload());
    await flush();

    expect(result.current).toMatchObject({ error: null, items: ["Lunch"] });
  });
});
