import LoginUseCase from "../../../../src/application/usecase/auth/Login";
import User from "../../../../src/domain/entity/User";
import {
  InvalidCredentialsError,
  TooManyLoginAttemptsError,
} from "../../../../src/domain/error/DomainError";
import LoginAttemptsMemory from "../../../../src/infra/auth/LoginAttemptsMemory";
import FixedClock from "../../../doubles/FixedClock";
import { authContext, credentials, now, registration } from "./authFixtures";

const wrongCredentials = { ...credentials, password: "wrong horse" };

describe("LoginUseCase", () => {
  let context: ReturnType<typeof authContext>;
  let login: LoginUseCase;

  beforeEach(async () => {
    context = authContext();
    await context.userRepository.saveUser(
      User.create(
        {
          name: registration.name,
          email: credentials.email,
          passwordHash: await context.passwordHasher.hash(credentials.password),
        },
        now,
      ),
    );
    login = new LoginUseCase(
      context.userRepository,
      context.passwordHasher,
      context.sessionStarter,
      new LoginAttemptsMemory(new FixedClock(now)),
    );
  });

  test("Should log in with the right credentials and open a session", async () => {
    const output = await login.execute(credentials);

    expect(output).toEqual({
      userId: 1,
      email: credentials.email,
      name: registration.name,
      sessionToken: "token-1",
    });
    const session = await context.sessionRepository.getSessionByTokenHash("digest:token-1");
    expect(session?.getUserId()).toBe(1);
  });

  test("Should find the user whatever the case and spaces of the email", async () => {
    const output = await login.execute({ ...credentials, email: "  ANA@example.com " });

    expect(output.userId).toBe(1);
  });

  test.each([
    ["a wrong password", { ...credentials, password: "wrong horse" }],
    ["an unknown email", { ...credentials, email: "bia@example.com" }],
    ["a malformed email", { ...credentials, email: "ana" }],
    ["a missing email", { password: credentials.password }],
    ["a missing password", { email: credentials.email }],
  ])("Should answer the same error for %s, without opening a session", async (_case, input) => {
    await expect(login.execute(input)).rejects.toThrow(InvalidCredentialsError);
    expect(await context.sessionRepository.getSessionByTokenHash("digest:token-1")).toBeNull();
  });

  test("Should still verify a password when the email is unknown, so timing does not reveal it", async () => {
    const verify = jest.spyOn(context.passwordHasher, "verify");

    await expect(login.execute({ ...credentials, email: "bia@example.com" })).rejects.toThrow(
      InvalidCredentialsError,
    );

    expect(verify).toHaveBeenCalledTimes(1);
  });

  async function failToLogIn(times: number, input = wrongCredentials) {
    for (let attempt = 0; attempt < times; attempt++) {
      await expect(login.execute(input)).rejects.toThrow(InvalidCredentialsError);
    }
  }

  test("Should refuse even the right password after too many attempts, without verifying it", async () => {
    await failToLogIn(LoginAttemptsMemory.MAX_ATTEMPTS);
    const verify = jest.spyOn(context.passwordHasher, "verify");

    await expect(login.execute(credentials)).rejects.toThrow(TooManyLoginAttemptsError);

    expect(verify).not.toHaveBeenCalled();
  });

  test("Should count the attempts of an email whatever its case and spaces", async () => {
    await failToLogIn(LoginAttemptsMemory.MAX_ATTEMPTS);

    await expect(
      login.execute({ ...wrongCredentials, email: "  ANA@example.com " }),
    ).rejects.toThrow(TooManyLoginAttemptsError);
  });

  test("Should limit an unknown email too, so the limit does not reveal who has an account", async () => {
    const unknown = { ...wrongCredentials, email: "bia@example.com" };
    await failToLogIn(LoginAttemptsMemory.MAX_ATTEMPTS, unknown);

    await expect(login.execute(unknown)).rejects.toThrow(TooManyLoginAttemptsError);
  });

  test("Should start counting again after a successful login", async () => {
    await failToLogIn(LoginAttemptsMemory.MAX_ATTEMPTS - 1);
    await login.execute(credentials);

    await failToLogIn(LoginAttemptsMemory.MAX_ATTEMPTS);
  });

  test("Should not let simultaneous attempts go over the limit", async () => {
    const attempts = Array.from({ length: LoginAttemptsMemory.MAX_ATTEMPTS + 5 }, () =>
      login.execute(wrongCredentials).catch((error: unknown) => error),
    );

    const errors = await Promise.all(attempts);

    expect(errors.filter((error) => error instanceof InvalidCredentialsError)).toHaveLength(
      LoginAttemptsMemory.MAX_ATTEMPTS,
    );
    expect(errors.filter((error) => error instanceof TooManyLoginAttemptsError)).toHaveLength(5);
  });
});
