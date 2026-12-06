import MealType from "../../../src/domain/entity/MealType";
import { ValidationError } from "../../../src/domain/error/DomainError";

describe("MealType", () => {
  test("Should create a system meal type, which has no owner and a position in the day", () => {
    const mealType = new MealType({ id: 3, userId: null, name: "Almoço", position: 3 });

    expect(mealType.getId()).toBe(3);
    expect(mealType.getUserId()).toBeNull();
    expect(mealType.getName()).toBe("Almoço");
    expect(mealType.getPosition()).toBe(3);
    expect(mealType.isSystem()).toBe(true);
  });

  test("Should create a meal type of a user, which has no position", () => {
    const mealType = new MealType({ id: 10, userId: 7, name: " Pré-treino ", position: null });

    expect(mealType.getUserId()).toBe(7);
    expect(mealType.getName()).toBe("Pré-treino");
    expect(mealType.getPosition()).toBeNull();
    expect(mealType.isSystem()).toBe(false);
  });

  test("Should create a new meal type of a user, not yet persisted, with a normalized name", () => {
    const mealType = MealType.create(7, "  Pré   treino ");

    expect(mealType.getId()).toBeUndefined();
    expect(mealType.getUserId()).toBe(7);
    expect(mealType.getName()).toBe("Pré treino");
    expect(mealType.getPosition()).toBeNull();
    expect(mealType.isSystem()).toBe(false);
  });

  test("Should throw if a new meal type has an invalid name", () => {
    expect(() => MealType.create(7, "A")).toThrow(ValidationError);
  });

  test("Should throw if the name is invalid", () => {
    expect(() => new MealType({ id: 1, userId: null, name: "", position: 1 })).toThrow(
      ValidationError,
    );
  });

  test.each([
    [7, true],
    [8, false],
  ])("Should tell whether a meal type of user 7 is visible to user %p", (userId, visible) => {
    const mealType = new MealType({ id: 10, userId: 7, name: "Pré-treino", position: null });

    expect(mealType.isVisibleTo(userId)).toBe(visible);
  });

  test("Should make a system meal type visible to every user", () => {
    const mealType = new MealType({ id: 1, userId: null, name: "Jantar", position: 5 });

    expect(mealType.isVisibleTo(1)).toBe(true);
    expect(mealType.isVisibleTo(99)).toBe(true);
  });

  test("Should rename a meal type of the user, keeping its id and owner", () => {
    const mealType = new MealType({ id: 10, userId: 7, name: "Pré-treino", position: null });

    const renamed = mealType.rename("  Pós   treino ");

    expect(renamed.getId()).toBe(10);
    expect(renamed.getUserId()).toBe(7);
    expect(renamed.getName()).toBe("Pós treino");
    expect(renamed.getPosition()).toBeNull();
    expect(mealType.getName()).toBe("Pré-treino");
  });

  test("Should throw if the new name is invalid", () => {
    const mealType = new MealType({ id: 10, userId: 7, name: "Pré-treino", position: null });

    expect(() => mealType.rename("A")).toThrow(ValidationError);
  });

  test("Should refuse to rename a meal type not yet persisted", () => {
    expect(() => MealType.create(7, "Pré-treino").rename("Pós-treino")).toThrow(ValidationError);
  });
});
