import { ValidationError } from "../error/DomainError";

const WHITESPACE_RUN = /\s+/g;

export default class MealTypeName {
  private value: string;

  static readonly MIN_LENGTH = 2;
  static readonly MAX_LENGTH = 50;

  constructor(name: unknown) {
    if (typeof name !== "string") throw new ValidationError("Meal type name is required.");
    const normalized = name.trim().replace(WHITESPACE_RUN, " ");
    if (normalized.length === 0) throw new ValidationError("Meal type name is required.");
    if (normalized.length < MealTypeName.MIN_LENGTH)
      throw new ValidationError(
        `Meal type name must be at least ${MealTypeName.MIN_LENGTH} characters long.`,
      );
    if (normalized.length > MealTypeName.MAX_LENGTH)
      throw new ValidationError(
        `Meal type name must not exceed ${MealTypeName.MAX_LENGTH} characters.`,
      );
    this.value = normalized;
  }

  getValue() {
    return this.value;
  }
}
