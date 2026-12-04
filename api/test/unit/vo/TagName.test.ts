import { ValidationError } from "../../../src/domain/error/DomainError";
import TagName from "../../../src/domain/vo/TagName";

describe("TagName", () => {
  test("Should create a valid tag name", () => {
    expect(new TagName("Almoço").getValue()).toBe("Almoço");
  });

  test("Should trim the ends and collapse repeated spaces", () => {
    expect(new TagName("  Café \t da   manhã  ").getValue()).toBe("Café da manhã");
  });

  test.each([undefined, null, 123, {}])(
    "Should throw if the name is not a string (%p)",
    (value) => {
      expect(() => new TagName(value)).toThrow(new ValidationError("Tag name is required."));
    },
  );

  test.each(["", "   "])("Should throw if the name is blank (%p)", (value) => {
    expect(() => new TagName(value)).toThrow(new ValidationError("Tag name is required."));
  });

  test("Should accept a name with the minimum length after normalizing", () => {
    expect(new TagName("  Pó ").getValue()).toBe("Pó");
  });

  test("Should throw if the name is shorter than the minimum length", () => {
    expect(() => new TagName(" A ")).toThrow(
      new ValidationError(`Tag name must be at least ${TagName.MIN_LENGTH} characters long.`),
    );
  });

  test("Should accept a name with the maximum length", () => {
    const name = "a".repeat(TagName.MAX_LENGTH);
    expect(new TagName(name).getValue()).toBe(name);
  });

  test("Should throw if the name exceeds the maximum length", () => {
    expect(() => new TagName("a".repeat(TagName.MAX_LENGTH + 1))).toThrow(
      new ValidationError(`Tag name must not exceed ${TagName.MAX_LENGTH} characters.`),
    );
  });
});
