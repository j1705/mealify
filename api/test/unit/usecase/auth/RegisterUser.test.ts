import RegisterUserUseCase from "../../../../src/application/usecase/auth/RegisterUser";
import Session from "../../../../src/domain/entity/Session";
import {
  EmailAlreadyRegisteredError,
  ValidationError,
} from "../../../../src/domain/error/DomainError";
import { authContext, now, registration } from "./authFixtures";

describe("RegisterUserUseCase", () => {
  let context: ReturnType<typeof authContext>;
  let registerUser: RegisterUserUseCase;

  beforeEach(() => {
    context = authContext();
    registerUser = new RegisterUserUseCase(
      context.userRepository,
      context.passwordHasher,
      context.sessionStarter,
      context.clock,
    );
  });

  test("Should register the user with the normalized name and email and open a session", async () => {
    const output = await registerUser.execute({
      ...registration,
      name: "  Ana   Silva ",
      email: " Ana@Example.com ",
    });

    expect(output).toEqual({
      userId: 1,
      email: "ana@example.com",
      name: "Ana Silva",
      sessionToken: "token-1",
    });
  });

  test("Should store only the password hash, stamped with the clock's current time", async () => {
    await registerUser.execute(registration);

    const user = await context.userRepository.getUserById(1);
    expect(user?.getPasswordHash()).toBe("hashed:correct horse");
    expect(user?.getCreatedAt()).toEqual(now);
  });

  test("Should save a session for the new user, found by the token digest", async () => {
    const { sessionToken } = await registerUser.execute(registration);

    const session = await context.sessionRepository.getSessionByTokenHash(`digest:${sessionToken}`);
    expect(session?.getUserId()).toBe(1);
    expect(session?.getExpiresAt()).toEqual(new Date(now.getTime() + Session.DURATION_MS));
  });

  test.each([
    [{ ...registration, name: undefined }, "Name is required."],
    [{ ...registration, name: "   " }, "Name is required."],
    [{ ...registration, name: "a".repeat(101) }, "Name must not exceed 100 characters."],
    [{ ...registration, email: "ana" }, "Invalid email."],
    [{ ...registration, password: "short" }, "Password must be at least 8 characters long."],
    [{ ...registration, password: undefined }, "Password is required."],
  ])("Should reject invalid registration data without saving: %p", async (input, message) => {
    await expect(registerUser.execute(input)).rejects.toThrow(new ValidationError(message));
    expect(await context.userRepository.getUserByEmail(registration.email)).toBeNull();
  });

  test("Should refuse an email already registered, in any case, without opening a session", async () => {
    await registerUser.execute(registration);

    await expect(
      registerUser.execute({ ...registration, email: "ANA@example.com" }),
    ).rejects.toThrow(EmailAlreadyRegisteredError);
    expect(await context.sessionRepository.getSessionByTokenHash("digest:token-2")).toBeNull();
  });
});
