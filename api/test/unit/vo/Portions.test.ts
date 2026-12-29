import { ValidationError } from "../../../src/domain/error/DomainError";
import Portions from "../../../src/domain/vo/Portions";

describe("Portions", () => {
  test.each([1, 0.33, 2.5])("Should accept %p", (portions) => {
    expect(new Portions(portions).getValue()).toBe(portions);
  });

  test.each([0, -1, NaN, Infinity, "1", null, undefined])("Should refuse %p", (portions) => {
    expect(() => new Portions(portions)).toThrow(new ValidationError("Invalid portions"));
  });
});
