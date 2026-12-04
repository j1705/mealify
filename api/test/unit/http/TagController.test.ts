import AuthenticateUseCase from "../../../src/application/usecase/auth/Authenticate";
import GetTagsUseCase from "../../../src/application/usecase/tag/GetTags";
import { AuthenticationRequiredError } from "../../../src/domain/error/DomainError";
import TagController from "../../../src/infra/controller/TagController";
import HttpServer, { HttpCallback } from "../../../src/infra/http/HttpServer";
import RequestAuthenticator from "../../../src/infra/http/RequestAuthenticator";
import SessionCookie, { SESSION_COOKIE_NAME } from "../../../src/infra/http/SessionCookie";

const USER_ID = 7;

const authenticate = {
  execute: async (token: string | undefined) => {
    if (!token) throw new AuthenticationRequiredError();
    return USER_ID;
  },
} as unknown as AuthenticateUseCase;

describe("TagController", () => {
  let handlers: Record<string, HttpCallback>;
  let getTags: { execute: jest.Mock };

  beforeEach(() => {
    handlers = {};
    const httpServer: HttpServer = {
      register: (method, url, callback) => {
        handlers[`${method} ${url}`] = callback;
      },
      listen: jest.fn(),
    };
    getTags = { execute: jest.fn().mockResolvedValue([]) };
    new TagController(
      httpServer,
      new RequestAuthenticator(authenticate, new SessionCookie(false)),
      getTags as unknown as GetTagsUseCase,
    );
  });

  test("GET /tags should list the tags of the signed-in user", async () => {
    await handlers["get /tags"]!({
      params: {},
      body: null,
      query: {},
      cookies: { [SESSION_COOKIE_NAME]: "token" },
    });

    expect(getTags.execute).toHaveBeenCalledWith(USER_ID);
  });

  test("GET /tags should refuse a request without a session", async () => {
    await expect(
      handlers["get /tags"]!({ params: {}, body: null, query: {}, cookies: {} }),
    ).rejects.toThrow(AuthenticationRequiredError);
    expect(getTags.execute).not.toHaveBeenCalled();
  });
});
