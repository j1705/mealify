import BadRequestError from "../../../src/infra/http/BadRequestError";
import HandleDateRange, { MAX_RANGE_DAYS } from "../../../src/infra/http/HandleDateRange";

describe("HandleDateRange", () => {
  test("Should accept a range of calendar days", () => {
    expect(new HandleDateRange("2026-12-14", "2026-12-20").getValue()).toEqual({
      from: "2026-12-14",
      to: "2026-12-20",
    });
  });

  test("Should accept a single day", () => {
    expect(new HandleDateRange("2026-12-14", "2026-12-14").getValue()).toEqual({
      from: "2026-12-14",
      to: "2026-12-14",
    });
  });

  test(`Should accept up to ${MAX_RANGE_DAYS} days, across months`, () => {
    expect(new HandleDateRange("2026-12-15", "2027-01-14").getValue()).toEqual({
      from: "2026-12-15",
      to: "2027-01-14",
    });
  });

  test.each([
    [undefined, "2026-12-20"],
    ["2026-12-14", undefined],
    ["", ""],
  ])("Should require both days: from %p to %p", (from, to) => {
    expect(() => new HandleDateRange(from, to)).toThrow(
      new BadRequestError("From and to dates are required"),
    );
  });

  test.each([
    ["2026-02-30", "2026-03-02"],
    ["2026-12-14", "20/12/2026"],
  ])("Should reject an invalid day: from %p to %p", (from, to) => {
    expect(() => new HandleDateRange(from, to)).toThrow(new BadRequestError("Invalid date range"));
  });

  test("Should reject a range that ends before it starts", () => {
    expect(() => new HandleDateRange("2026-12-20", "2026-12-14")).toThrow(
      new BadRequestError("Invalid date range"),
    );
  });

  test(`Should reject a range longer than ${MAX_RANGE_DAYS} days`, () => {
    expect(() => new HandleDateRange("2026-12-15", "2027-01-15")).toThrow(
      new BadRequestError(`Date range must be at most ${MAX_RANGE_DAYS} days`),
    );
  });
});
