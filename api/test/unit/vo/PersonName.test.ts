import { ValidationError } from "../../../src/domain/error/DomainError";
import PersonName from "../../../src/domain/vo/PersonName";

describe("PersonName", () => {
  test("Should create a valid person name", () => {
    expect(new PersonName("Julio Calheiros").getValue()).toBe("Julio Calheiros");
  });

  test("Should accept a single-letter name", () => {
    expect(new PersonName("J").getValue()).toBe("J");
  });

  test("Should trim the ends and collapse repeated spaces", () => {
    expect(new PersonName("  Julio \t  Calheiros  ").getValue()).toBe("Julio Calheiros");
  });

  test.each([undefined, null, 123, {}])(
    "Should throw if the name is not a string (%p)",
    (value) => {
      expect(() => new PersonName(value)).toThrow(new ValidationError("Name is required."));
    },
  );

  test.each(["", "   ", "\t\n"])("Should throw if the name is blank (%p)", (value) => {
    expect(() => new PersonName(value)).toThrow(new ValidationError("Name is required."));
  });

  test("Should accept a name with the maximum length after normalizing", () => {
    const name = "a".repeat(PersonName.MAX_LENGTH);
    expect(new PersonName(`  ${name}  `).getValue()).toBe(name);
  });

  test("Should throw if the name exceeds the maximum length", () => {
    expect(() => new PersonName("a".repeat(PersonName.MAX_LENGTH + 1))).toThrow(
      new ValidationError(`Name must not exceed ${PersonName.MAX_LENGTH} characters.`),
    );
  });
});
