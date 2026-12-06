import Tag from "../../../src/domain/entity/Tag";
import { ValidationError } from "../../../src/domain/error/DomainError";

describe("Tag", () => {
  test("Should create a system tag, which has no owner and a position in the day", () => {
    const tag = new Tag({ id: 3, userId: null, name: "Almoço", position: 3 });

    expect(tag.getId()).toBe(3);
    expect(tag.getUserId()).toBeNull();
    expect(tag.getName()).toBe("Almoço");
    expect(tag.getPosition()).toBe(3);
    expect(tag.isSystem()).toBe(true);
  });

  test("Should create a tag of a user, which has no position", () => {
    const tag = new Tag({ id: 10, userId: 7, name: " Pré-treino ", position: null });

    expect(tag.getUserId()).toBe(7);
    expect(tag.getName()).toBe("Pré-treino");
    expect(tag.getPosition()).toBeNull();
    expect(tag.isSystem()).toBe(false);
  });

  test("Should create a new tag of a user, not yet persisted, with a normalized name", () => {
    const tag = Tag.create(7, "  Pré   treino ");

    expect(tag.getId()).toBeUndefined();
    expect(tag.getUserId()).toBe(7);
    expect(tag.getName()).toBe("Pré treino");
    expect(tag.getPosition()).toBeNull();
    expect(tag.isSystem()).toBe(false);
  });

  test("Should throw if a new tag has an invalid name", () => {
    expect(() => Tag.create(7, "A")).toThrow(ValidationError);
  });

  test("Should throw if the name is invalid", () => {
    expect(() => new Tag({ id: 1, userId: null, name: "", position: 1 })).toThrow(ValidationError);
  });

  test.each([
    [7, true],
    [8, false],
  ])("Should tell whether a tag of user 7 is visible to user %p", (userId, visible) => {
    const tag = new Tag({ id: 10, userId: 7, name: "Pré-treino", position: null });

    expect(tag.isVisibleTo(userId)).toBe(visible);
  });

  test("Should make a system tag visible to every user", () => {
    const tag = new Tag({ id: 1, userId: null, name: "Jantar", position: 5 });

    expect(tag.isVisibleTo(1)).toBe(true);
    expect(tag.isVisibleTo(99)).toBe(true);
  });

  test("Should rename a tag of the user, keeping its id and owner", () => {
    const tag = new Tag({ id: 10, userId: 7, name: "Pré-treino", position: null });

    const renamed = tag.rename("  Pós   treino ");

    expect(renamed.getId()).toBe(10);
    expect(renamed.getUserId()).toBe(7);
    expect(renamed.getName()).toBe("Pós treino");
    expect(renamed.getPosition()).toBeNull();
    expect(tag.getName()).toBe("Pré-treino");
  });

  test("Should throw if the new name is invalid", () => {
    const tag = new Tag({ id: 10, userId: 7, name: "Pré-treino", position: null });

    expect(() => tag.rename("A")).toThrow(ValidationError);
  });

  test("Should refuse to rename a tag not yet persisted", () => {
    expect(() => Tag.create(7, "Pré-treino").rename("Pós-treino")).toThrow(ValidationError);
  });
});
