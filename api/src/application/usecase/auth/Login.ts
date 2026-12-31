import {
  InvalidCredentialsError,
  TooManyLoginAttemptsError,
} from "../../../domain/error/DomainError";
import Email from "../../../domain/vo/Email";
import LoginAttempts from "../../auth/LoginAttempts";
import PasswordHasher from "../../auth/PasswordHasher";
import UserRepository from "../../repository/UserRepository";
import SessionStarter from "../../service/SessionStarter";
import { currentUserOutputOf, LoginInput, SessionOutput } from "./AuthInputOutput";

const PASSWORD_FOR_UNKNOWN_EMAIL = "password-checked-only-to-spend-the-same-time";

export default class LoginUseCase {
  private hashForUnknownEmail: Promise<string> | undefined;

  constructor(
    readonly userRepository: UserRepository,
    readonly passwordHasher: PasswordHasher,
    readonly sessionStarter: SessionStarter,
    readonly loginAttempts: LoginAttempts,
  ) {}

  async execute({ email, password }: LoginInput): Promise<SessionOutput> {
    const normalizedEmail = normalizeEmail(email);
    if (!this.loginAttempts.tryRegister(normalizedEmail)) throw new TooManyLoginAttemptsError();
    const user = await this.userRepository.getUserByEmail(normalizedEmail);
    const passwordMatches = await this.passwordHasher.verify(
      typeof password === "string" ? password : "",
      user?.getPasswordHash() ?? (await this.passwordHashForUnknownEmail()),
    );
    if (!user || !passwordMatches) throw new InvalidCredentialsError();
    this.loginAttempts.clear(normalizedEmail);
    const currentUser = currentUserOutputOf(user);
    const sessionToken = await this.sessionStarter.start(currentUser.userId);
    return { ...currentUser, sessionToken };
  }

  private passwordHashForUnknownEmail(): Promise<string> {
    this.hashForUnknownEmail ??= this.passwordHasher.hash(PASSWORD_FOR_UNKNOWN_EMAIL);
    return this.hashForUnknownEmail;
  }
}

function normalizeEmail(email: unknown): string {
  try {
    return new Email(email).getValue();
  } catch {
    throw new InvalidCredentialsError();
  }
}
