import DomainError, {
  AuthenticationRequiredError,
  ConflictError,
  EmailAlreadyRegisteredError,
  InvalidCredentialsError,
  ItemAlreadyRegisteredError,
  ItemNotFoundError,
  MealNotFoundError,
  NotFoundError,
  MealTypeAlreadyRegisteredError,
  MealTypeInUseError,
  MealTypeNotFoundError,
  UnauthorizedError,
  ValidationError,
} from "../../../src/domain/error/DomainError";

describe("DomainError", () => {
  test("Should only be thrown through a specific subclass", () => {
    // @ts-expect-error DomainError is abstract
    const instantiate = () => new DomainError("Generic failure");

    expect(instantiate).toBeDefined();
  });

  test.each([
    [NotFoundError, "Item not found"],
    [ConflictError, "Item already exists"],
    [ValidationError, "Invalid Unit"],
    [UnauthorizedError, "Not allowed"],
  ])("Should create %p carrying only its message", (ErrorClass, message) => {
    const error = new ErrorClass(message);

    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(DomainError);
    expect(error).toBeInstanceOf(ErrorClass);
    expect(error.name).toBe(ErrorClass.name);
    expect(error.message).toBe(message);
    expect(error).not.toHaveProperty("statusCode");
  });

  test.each([
    [ItemNotFoundError, "Item not found"],
    [MealNotFoundError, "Meal not found"],
    [MealTypeNotFoundError, "Meal type not found"],
  ])("Should create %p as a NotFoundError with a fixed message", (ErrorClass, message) => {
    const error = new ErrorClass();

    expect(error).toBeInstanceOf(NotFoundError);
    expect(error.name).toBe(ErrorClass.name);
    expect(error.message).toBe(message);
  });

  test.each([
    [ItemAlreadyRegisteredError, "Item already registered"],
    [EmailAlreadyRegisteredError, "Email already registered"],
    [MealTypeAlreadyRegisteredError, "Meal type already registered"],
    [MealTypeInUseError, "Meal type is used in a meal"],
  ])("Should create %p as a ConflictError with a fixed message", (ErrorClass, message) => {
    const error = new ErrorClass();

    expect(error).toBeInstanceOf(ConflictError);
    expect(error.name).toBe(ErrorClass.name);
    expect(error.message).toBe(message);
  });

  test.each([
    [InvalidCredentialsError, "Invalid email or password"],
    [AuthenticationRequiredError, "Authentication required"],
  ])("Should create %p as an UnauthorizedError with a fixed message", (ErrorClass, message) => {
    const error = new ErrorClass();

    expect(error).toBeInstanceOf(UnauthorizedError);
    expect(error.name).toBe(ErrorClass.name);
    expect(error.message).toBe(message);
  });
});
