import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter, useLocation, useNavigate } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { useSelectedDate } from "../../src/hooks/useSelectedDate";

function renderAt(path: string) {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>
  );
  return renderHook(
    () => ({ ...useSelectedDate(), location: useLocation(), navigate: useNavigate() }),
    { wrapper },
  );
}

describe("useSelectedDate", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 19, 12, 0));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test("selects today when the address names no day", () => {
    const { result } = renderAt("/");

    expect(result.current.selectedDate).toBe("2026-12-19");
    expect(result.current.today).toBe("2026-12-19");
  });

  test("selects the day in the address", () => {
    expect(renderAt("/?date=2026-12-15").result.current.selectedDate).toBe("2026-12-15");
  });

  test.each(["/?date=2026-12-20", "/?date=2026-02-30"])("selects today for %s", (path) => {
    expect(renderAt(path).result.current.selectedDate).toBe("2026-12-19");
  });

  test("puts the chosen day in the address, letting the browser go back", () => {
    const { result } = renderAt("/");

    act(() => result.current.selectDate("2026-12-15"));

    expect(result.current.selectedDate).toBe("2026-12-15");
    expect(result.current.location.search).toBe("?date=2026-12-15");

    act(() => result.current.navigate(-1));

    expect(result.current.selectedDate).toBe("2026-12-19");
  });

  test("leaves the day out of the address when today is chosen", () => {
    const { result } = renderAt("/?date=2026-12-15");

    act(() => result.current.selectDate("2026-12-19"));

    expect(result.current.selectedDate).toBe("2026-12-19");
    expect(result.current.location.search).toBe("");
  });
});
