import User from "../../../src/domain/entity/User";
import { ValidationError } from "../../../src/domain/error/DomainError";

const createdAt = new Date("2026-11-22T12:00:00.000Z");
const props = { name: "Ana Silva", email: "ana@example.com", passwordHash: "hash" };

describe("User", () => {
  test("Should create a user without an id, normalizing the name and email", () => {
    const user = User.create(
      { ...props, name: "  Ana   Silva ", email: " Ana@Example.com" },
      createdAt,
    );

    expect(user.getId()).toBeUndefined();
    expect(user.getName()).toBe("Ana Silva");
    expect(user.getEmail()).toBe("ana@example.com");
    expect(user.getPasswordHash()).toBe("hash");
    expect(user.getCreatedAt()).toEqual(createdAt);
  });

  test("Should restore a persisted user", () => {
    const user = new User({ ...props, id: 7, createdAt });

    expect(user.getId()).toBe(7);
    expect(user.getName()).toBe("Ana Silva");
  });

  test("Should reject an invalid email", () => {
    expect(() => User.create({ ...props, email: "ana" }, createdAt)).toThrow(
      new ValidationError("Invalid email."),
    );
  });

  test("Should reject a blank name", () => {
    expect(() => User.create({ ...props, name: "   " }, createdAt)).toThrow(
      new ValidationError("Name is required."),
    );
  });
});
