import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import {
  addDays,
  formatDayMonthBR,
  formatShortDayBR,
  formatLongDayBR,
  formatWeekRange,
  isISODate,
  isPastOrToday,
  relativeDayLabel,
  shortWeekday,
  startOfWeek,
  weekDays,
} from "../../src/utils/date";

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

describe("calendar arithmetic", () => {
  test("adds days across months and years", () => {
    expect(addDays("2026-12-19", 1)).toBe("2026-12-20");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
    expect(addDays("2026-12-19", -7)).toBe("2026-12-12");
  });

  test.each([
    ["2026-12-14", "2026-12-14"],
    ["2026-12-19", "2026-12-14"],
    ["2026-12-20", "2026-12-14"],
    ["2027-01-01", "2026-12-28"],
  ])("starts the week of %s on Monday %s", (date, monday) => {
    expect(startOfWeek(date)).toBe(monday);
  });

  test("lists the seven days of a week", () => {
    expect(weekDays("2026-12-28")).toEqual([
      "2026-12-28",
      "2026-12-29",
      "2026-12-30",
      "2026-12-31",
      "2027-01-01",
      "2027-01-02",
      "2027-01-03",
    ]);
  });
});

describe("day labels", () => {
  const today = "2026-12-19";

  test("names today and yesterday", () => {
    expect(relativeDayLabel("2026-12-19", today)).toBe("hoje");
    expect(relativeDayLabel("2026-12-18", today)).toBe("ontem");
  });

  test("names an older day by the weekday and the date", () => {
    expect(relativeDayLabel("2026-12-15", today)).toBe("terça-feira, 15 de dezembro");
  });

  test("writes a day in full, without a leading zero", () => {
    expect(formatLongDayBR("2026-12-05")).toBe("sábado, 5 de dezembro");
  });

  test.each([
    ["2026-12-14", "seg"],
    ["2026-12-19", "sáb"],
    ["2026-12-20", "dom"],
  ])("abbreviates the weekday of %s as %s", (date, weekday) => {
    expect(shortWeekday(date)).toBe(weekday);
  });

  test("shows the day and the month", () => {
    expect(formatDayMonthBR("2026-03-05")).toBe("05/03");
  });

  test("shows a day of this year by the short weekday, the day and the month", () => {
    expect(formatShortDayBR("2026-11-21", today)).toBe("sáb · 21/11");
  });

  test("adds the year to a day of another year", () => {
    expect(formatShortDayBR("2025-11-21", today)).toBe("sex · 21/11/2025");
  });

  test.each([
    ["2026-12-14", "14 – 20 de dez de 2026"],
    ["2026-12-28", "28 de dez de 2026 – 3 de jan de 2027"],
    ["2026-03-30", "30 de mar – 5 de abr de 2026"],
  ])("describes the week of %s as %s", (weekStart, label) => {
    expect(formatWeekRange(weekStart)).toBe(label);
  });
});
