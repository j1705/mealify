import { ValidationError } from "../error/DomainError";

export default class Portions {
  private value: number;

  constructor(portions: unknown) {
    if (!Portions.isPositiveFiniteNumber(portions)) throw new ValidationError("Invalid portions");
    this.value = portions;
  }

  private static isPositiveFiniteNumber(portions: unknown): portions is number {
    return typeof portions === "number" && Number.isFinite(portions) && portions > 0;
  }

  getValue() {
    return this.value;
  }
}
