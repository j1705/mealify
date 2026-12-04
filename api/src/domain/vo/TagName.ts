import { ValidationError } from "../error/DomainError";

const WHITESPACE_RUN = /\s+/g;

export default class TagName {
  private value: string;

  static readonly MIN_LENGTH = 2;
  static readonly MAX_LENGTH = 50;

  constructor(name: unknown) {
    if (typeof name !== "string") throw new ValidationError("Tag name is required.");
    const normalized = name.trim().replace(WHITESPACE_RUN, " ");
    if (normalized.length === 0) throw new ValidationError("Tag name is required.");
    if (normalized.length < TagName.MIN_LENGTH)
      throw new ValidationError(`Tag name must be at least ${TagName.MIN_LENGTH} characters long.`);
    if (normalized.length > TagName.MAX_LENGTH)
      throw new ValidationError(`Tag name must not exceed ${TagName.MAX_LENGTH} characters.`);
    this.value = normalized;
  }

  getValue() {
    return this.value;
  }
}
