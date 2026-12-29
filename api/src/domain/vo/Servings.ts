import { ValidationError } from "../error/DomainError";

export default class Servings {
  private value: number;

  constructor(servings: unknown) {
    if (!Servings.isPositiveFiniteNumber(servings)) throw new ValidationError("Invalid servings");
    this.value = servings;
  }

  private static isPositiveFiniteNumber(servings: unknown): servings is number {
    return typeof servings === "number" && Number.isFinite(servings) && servings > 0;
  }

  getValue() {
    return this.value;
  }
}
