import { describe, expect, test } from "vitest";
import { describeFiber, formatFiber, missingFiberHint, sumFiber } from "../../src/utils/fiber";

describe("sumFiber", () => {
  test("mirrors the API rule: adds what is known and counts the items without data", () => {
    expect(sumFiber([2.5, null, 1])).toEqual({ amount: 3.5, itemsWithoutData: 1 });
    expect(sumFiber([null, null])).toEqual({ amount: null, itemsWithoutData: 2 });
    expect(sumFiber([])).toEqual({ amount: 0, itemsWithoutData: 0 });
  });
});

describe("a fiber total", () => {
  test.each([
    [{ amount: 12, itemsWithoutData: 0 }, "12g", "12g"],
    [{ amount: 12, itemsWithoutData: 2 }, "≥ 12g", "pelo menos 12g"],
    [{ amount: null, itemsWithoutData: 2 }, "—", "sem informação"],
  ])("%j is written %p and read %p", (fiber, written, read) => {
    expect(formatFiber(fiber)).toBe(written);
    expect(describeFiber(fiber)).toBe(read);
  });

  test.each([
    [0, undefined],
    [1, "1 item sem informação"],
    [3, "3 itens sem informação"],
  ])("tells about %i items without data", (itemsWithoutData, hint) => {
    expect(missingFiberHint({ amount: 1, itemsWithoutData })).toBe(hint);
  });
});
