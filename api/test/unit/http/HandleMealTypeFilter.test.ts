import BadRequestError from "../../../src/infra/http/BadRequestError";
import HandleMealTypeFilter from "../../../src/infra/http/HandleMealTypeFilter";

describe("HandleMealTypeFilter", () => {
  test.each([undefined, ""])("Should mean no filter when the meal type is %p", (mealTypeId) => {
    expect(new HandleMealTypeFilter(mealTypeId).getValue()).toBeUndefined();
  });

  test("Should accept a meal type id", () => {
    expect(new HandleMealTypeFilter("3").getValue()).toBe(3);
  });

  test.each(["0", "-1", "1.5", "abc", " ", "2147483648"])("Should reject %p", (mealTypeId) => {
    expect(() => new HandleMealTypeFilter(mealTypeId)).toThrow(
      new BadRequestError("Invalid meal type filter"),
    );
  });
});
