import { ValidationError } from "../../../src/domain/error/DomainError";
import MealTypeName from "../../../src/domain/vo/MealTypeName";

describe("MealTypeName", () => {
  test("Should create a valid meal type name", () => {
    expect(new MealTypeName("Almoço").getValue()).toBe("Almoço");
  });

  test("Should trim the ends and collapse repeated spaces", () => {
    expect(new MealTypeName("  Café \t da   manhã  ").getValue()).toBe("Café da manhã");
  });

  test.each([undefined, null, 123, {}])(
    "Should throw if the name is not a string (%p)",
    (value) => {
      expect(() => new MealTypeName(value)).toThrow(
        new ValidationError("Meal type name is required."),
      );
    },
  );

  test.each(["", "   "])("Should throw if the name is blank (%p)", (value) => {
    expect(() => new MealTypeName(value)).toThrow(
      new ValidationError("Meal type name is required."),
    );
  });

  test("Should accept a name with the minimum length after normalizing", () => {
    expect(new MealTypeName("  Pó ").getValue()).toBe("Pó");
  });

  test("Should throw if the name is shorter than the minimum length", () => {
    expect(() => new MealTypeName(" A ")).toThrow(
      new ValidationError(
        `Meal type name must be at least ${MealTypeName.MIN_LENGTH} characters long.`,
      ),
    );
  });

  test("Should accept a name with the maximum length", () => {
    const name = "a".repeat(MealTypeName.MAX_LENGTH);
    expect(new MealTypeName(name).getValue()).toBe(name);
  });

  test("Should throw if the name exceeds the maximum length", () => {
    expect(() => new MealTypeName("a".repeat(MealTypeName.MAX_LENGTH + 1))).toThrow(
      new ValidationError(`Meal type name must not exceed ${MealTypeName.MAX_LENGTH} characters.`),
    );
  });
});
