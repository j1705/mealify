import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { isISODate, isPastOrToday } from "../../src/utils/date";

describe("isISODate", () => {
  test.each(["2026-12-15", "2024-02-29"])("accepts the calendar day %s", (date) => {
    expect(isISODate(date)).toBe(true);
  });

  test.each(["2026-02-30", "2025-02-29", "15/12/2026", "2026-12-15T00:00:00Z", "2026-1-5", ""])(
    "rejects %p",
    (date) => {
      expect(isISODate(date)).toBe(false);
    },
  );
});

describe("isPastOrToday", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 19, 23, 30));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test.each(["2026-12-19", "2026-12-18", "2025-01-01"])("accepts %s", (date) => {
    expect(isPastOrToday(date)).toBe(true);
  });

  test.each(["2026-12-20", "2027-01-01"])("rejects the future day %s", (date) => {
    expect(isPastOrToday(date)).toBe(false);
  });
});
