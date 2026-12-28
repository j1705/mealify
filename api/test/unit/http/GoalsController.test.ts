import AuthenticateUseCase from "../../../src/application/usecase/auth/Authenticate";
import GetUserGoalsUseCase from "../../../src/application/usecase/goals/GetUserGoals";
import UpdateUserGoalsUseCase from "../../../src/application/usecase/goals/UpdateUserGoals";
import { AuthenticationRequiredError } from "../../../src/domain/error/DomainError";
import GoalsController from "../../../src/infra/controller/GoalsController";
import BadRequestError from "../../../src/infra/http/BadRequestError";
import HttpServer, { HttpCallback, HttpCookies } from "../../../src/infra/http/HttpServer";
import RequestAuthenticator from "../../../src/infra/http/RequestAuthenticator";
import SessionCookie, { SESSION_COOKIE_NAME } from "../../../src/infra/http/SessionCookie";

const USER_ID = 7;
const SESSION = { [SESSION_COOKIE_NAME]: "token" };

const authenticate = {
  execute: async (token: string | undefined) => {
    if (!token) throw new AuthenticationRequiredError();
    return USER_ID;
  },
} as unknown as AuthenticateUseCase;

describe("GoalsController", () => {
  let handlers: Record<string, HttpCallback>;
  let getGoals: { execute: jest.Mock };
  let updateGoals: { execute: jest.Mock };

  beforeEach(() => {
    handlers = {};
    const httpServer: HttpServer = {
      register: (method, url, callback) => {
        handlers[`${method} ${url}`] = callback;
      },
      listen: jest.fn(),
    };
    getGoals = { execute: jest.fn() };
    updateGoals = { execute: jest.fn() };
    new GoalsController(
      httpServer,
      new RequestAuthenticator(authenticate, new SessionCookie(false)),
      getGoals as unknown as GetUserGoalsUseCase,
      updateGoals as unknown as UpdateUserGoalsUseCase,
    );
  });

  const call = (key: string, body: unknown = null, cookies: HttpCookies = SESSION) =>
    handlers[key]!({ params: {}, body, query: {}, cookies });

  test("GET /goals should ask the goals of the user", async () => {
    await call("get /goals");
    expect(getGoals.execute).toHaveBeenCalledWith(USER_ID);
  });

  test("PUT /goals should save the goals of the user", async () => {
    const goals = { calories: 2000, protein: 130, carbohydrate: null, fat: 65, fiber: 30 };

    await call("put /goals", goals);

    expect(updateGoals.execute).toHaveBeenCalledWith(USER_ID, goals);
  });

  test.each([[null], [undefined], ["2000"], [[2000]]])(
    "PUT /goals should refuse a body that is not an object: %p",
    async (body) => {
      await expect(call("put /goals", body)).rejects.toThrow(
        new BadRequestError("Goals must be an object"),
      );
      expect(updateGoals.execute).not.toHaveBeenCalled();
    },
  );

  test.each(["get /goals", "put /goals"])(
    "%s should refuse a request without a session",
    async (key) => {
      await expect(call(key, {}, {})).rejects.toThrow(AuthenticationRequiredError);
      expect(getGoals.execute).not.toHaveBeenCalled();
      expect(updateGoals.execute).not.toHaveBeenCalled();
    },
  );
});
