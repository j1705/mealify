import BadRequestError from "../../../src/infra/http/BadRequestError";
import HandleSearch from "../../../src/infra/http/HandleSearch";

describe("HandleSearch", () => {
  test.each([undefined, "", "   "])("Should mean no filter when the term is %p", (search) => {
    expect(new HandleSearch(search).getValue()).toBeUndefined();
  });

  test("Should trim the term", () => {
    expect(new HandleSearch("  arroz ").getValue()).toBe("arroz");
  });

  test("Should accept a term of 100 characters, counted after trimming", () => {
    const term = "a".repeat(100);
    expect(new HandleSearch(` ${term} `).getValue()).toBe(term);
  });

  test("Should reject a term longer than 100 characters", () => {
    expect(() => new HandleSearch("a".repeat(101))).toThrow(
      new BadRequestError("Search must be at most 100 characters"),
    );
  });
});
