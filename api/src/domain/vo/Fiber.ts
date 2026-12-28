import { ValidationError } from "../error/DomainError";
import { isNonNegativeNumber } from "./validators";

export default class Fiber {
  private value: number | null;

  constructor(fiber: unknown) {
    if (fiber === null || fiber === undefined) {
      this.value = null;
      return;
    }
    if (!isNonNegativeNumber(fiber)) throw new ValidationError("Invalid Fiber");
    this.value = fiber;
  }

  getValue() {
    return this.value;
  }
}
