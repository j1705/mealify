import { renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { useDateParam } from "../../src/hooks/useDateParam";

function renderAt(path: string) {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>
  );
  return renderHook(() => useDateParam(), { wrapper }).result.current;
}

describe("useDateParam", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 19, 12, 0));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test("reads the day in the query", () => {
    expect(renderAt("/meals?date=2026-12-15")).toBe("2026-12-15");
  });

  test("reads today", () => {
    expect(renderAt("/meals?date=2026-12-19")).toBe("2026-12-19");
  });

  test.each(["/meals", "/meals?date=", "/meals?date=2026-02-30", "/meals?date=hoje"])(
    "has no day for %s",
    (path) => {
      expect(renderAt(path)).toBeUndefined();
    },
  );

  test("has no day for a day in the future", () => {
    expect(renderAt("/meals?date=2026-12-20")).toBeUndefined();
  });
});
