import { ValidationError } from "../../../src/domain/error/DomainError";
import Fiber from "../../../src/domain/vo/Fiber";

describe("Fiber", () => {
  test.each([0, 2.7])("Should keep a known amount (%p)", (amount) => {
    expect(new Fiber(amount).getValue()).toBe(amount);
  });

  test.each([null, undefined])("Should treat %p as unknown, not as zero", (amount) => {
    expect(new Fiber(amount).getValue()).toBeNull();
  });

  test.each([-1, "2", NaN, Infinity])("Should throw if the amount is invalid (%p)", (amount) => {
    expect(() => new Fiber(amount)).toThrow(ValidationError);
    expect(() => new Fiber(amount)).toThrow("Invalid Fiber");
  });
});
