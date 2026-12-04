import { ValidationError } from "../error/DomainError";

const WHITESPACE_RUN = /\s+/g;

export default class PersonName {
  private value: string;

  static readonly MIN_LENGTH = 1;
  static readonly MAX_LENGTH = 100;

  constructor(name: unknown) {
    if (typeof name !== "string") throw new ValidationError("Name is required.");
    const normalized = name.trim().replace(WHITESPACE_RUN, " ");
    if (normalized.length < PersonName.MIN_LENGTH) throw new ValidationError("Name is required.");
    if (normalized.length > PersonName.MAX_LENGTH)
      throw new ValidationError(`Name must not exceed ${PersonName.MAX_LENGTH} characters.`);
    this.value = normalized;
  }

  getValue() {
    return this.value;
  }
}
