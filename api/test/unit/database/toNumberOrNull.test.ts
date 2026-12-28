import toNumberOrNull from "../../../src/infra/database/toNumberOrNull";

describe("toNumberOrNull", () => {
  test("Should turn a numeric column into a number", () => {
    expect(toNumberOrNull("2.70")).toBe(2.7);
    expect(toNumberOrNull("0")).toBe(0);
  });

  test("Should keep null instead of turning it into zero", () => {
    expect(toNumberOrNull(null)).toBeNull();
  });
});
