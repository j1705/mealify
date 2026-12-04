import BadRequestError from "../../../src/infra/http/BadRequestError";
import HandleTagFilter from "../../../src/infra/http/HandleTagFilter";

describe("HandleTagFilter", () => {
  test.each([undefined, ""])("Should mean no filter when the tag is %p", (tagId) => {
    expect(new HandleTagFilter(tagId).getValue()).toBeUndefined();
  });

  test("Should accept a tag id", () => {
    expect(new HandleTagFilter("3").getValue()).toBe(3);
  });

  test.each(["0", "-1", "1.5", "abc", " ", "2147483648"])("Should reject %p", (tagId) => {
    expect(() => new HandleTagFilter(tagId)).toThrow(new BadRequestError("Invalid tag filter"));
  });
});
