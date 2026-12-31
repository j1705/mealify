export default abstract class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
  }
}

export class NotFoundError extends DomainError {}

export class ItemNotFoundError extends NotFoundError {
  constructor() {
    super("Item not found");
  }
}

export class MealNotFoundError extends NotFoundError {
  constructor() {
    super("Meal not found");
  }
}

export class MealTypeNotFoundError extends NotFoundError {
  constructor() {
    super("Meal type not found");
  }
}

export class RecipeNotFoundError extends NotFoundError {
  constructor() {
    super("Recipe not found");
  }
}

export class ConflictError extends DomainError {}

export class ItemAlreadyRegisteredError extends ConflictError {
  constructor() {
    super("Item already registered");
  }
}

export class ItemUsedInMealError extends ConflictError {
  constructor() {
    super("Item is used in a meal");
  }
}

export class ItemUsedInRecipeError extends ConflictError {
  constructor() {
    super("Item is used in a recipe");
  }
}

export class RecipeAlreadyRegisteredError extends ConflictError {
  constructor() {
    super("Recipe already registered");
  }
}

export class MealTypeAlreadyRegisteredError extends ConflictError {
  constructor() {
    super("Meal type already registered");
  }
}

export class MealTypeInUseError extends ConflictError {
  constructor() {
    super("Meal type is used in a meal");
  }
}

export class EmailAlreadyRegisteredError extends ConflictError {
  constructor() {
    super("Email already registered");
  }
}

export class ValidationError extends DomainError {}

export class UnauthorizedError extends DomainError {}

export class InvalidCredentialsError extends UnauthorizedError {
  constructor() {
    super("Invalid email or password");
  }
}

export class TooManyLoginAttemptsError extends DomainError {
  constructor() {
    super("Too many login attempts");
  }
}

export class AuthenticationRequiredError extends UnauthorizedError {
  constructor() {
    super("Authentication required");
  }
}
