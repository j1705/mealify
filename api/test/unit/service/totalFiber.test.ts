import totalFiber from "../../../src/domain/service/totalFiber";

describe("totalFiber", () => {
  test("Should add up known amounts", () => {
    expect(totalFiber([2.5, 0, 1])).toEqual({ amount: 3.5, itemsWithoutData: 0 });
  });

  test("Should add up what is known and count the items without data", () => {
    expect(totalFiber([2.5, null, null])).toEqual({ amount: 2.5, itemsWithoutData: 2 });
  });

  test("Should have an unknown amount when no item has data", () => {
    expect(totalFiber([null, null])).toEqual({ amount: null, itemsWithoutData: 2 });
  });

  test("Should be zero without items", () => {
    expect(totalFiber([])).toEqual({ amount: 0, itemsWithoutData: 0 });
  });
});
