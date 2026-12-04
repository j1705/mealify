import User from "../../../domain/entity/User";

export type LoginInput = {
  email?: unknown;
  password?: unknown;
};

export type RegisterInput = LoginInput & {
  name?: unknown;
};

export type CurrentUserOutput = {
  userId: number;
  email: string;
  name: string;
};

export type SessionOutput = CurrentUserOutput & {
  sessionToken: string;
};

export function currentUserOutputOf(user: User): CurrentUserOutput {
  return { userId: user.getId()!, email: user.getEmail(), name: user.getName() };
}
