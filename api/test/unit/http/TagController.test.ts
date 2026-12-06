import AuthenticateUseCase from "../../../src/application/usecase/auth/Authenticate";
import CreateTagUseCase from "../../../src/application/usecase/tag/CreateTag";
import DeleteTagUseCase from "../../../src/application/usecase/tag/DeleteTag";
import GetTagsUseCase from "../../../src/application/usecase/tag/GetTags";
import UpdateTagUseCase from "../../../src/application/usecase/tag/UpdateTag";
import { AuthenticationRequiredError } from "../../../src/domain/error/DomainError";
import TagController from "../../../src/infra/controller/TagController";
import BadRequestError from "../../../src/infra/http/BadRequestError";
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
  let createTag: { execute: jest.Mock };
  let updateTag: { execute: jest.Mock };
  let deleteTag: { execute: jest.Mock };
  const signedIn = (body: unknown, params: Record<string, string> = {}) => ({
    params,
    body,
    query: {},
    cookies: { [SESSION_COOKIE_NAME]: "token" },
  });

  beforeEach(() => {
    handlers = {};
    const httpServer: HttpServer = {
      register: (method, url, callback) => {
        handlers[`${method} ${url}`] = callback;
      },
      listen: jest.fn(),
    };
    getTags = { execute: jest.fn().mockResolvedValue([]) };
    createTag = { execute: jest.fn() };
    updateTag = { execute: jest.fn() };
    deleteTag = { execute: jest.fn() };
    new TagController(
      httpServer,
      new RequestAuthenticator(authenticate, new SessionCookie(false)),
      getTags as unknown as GetTagsUseCase,
      createTag as unknown as CreateTagUseCase,
      updateTag as unknown as UpdateTagUseCase,
      deleteTag as unknown as DeleteTagUseCase,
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

  test("POST /tags should create a tag for the signed-in user", async () => {
    await handlers["post /tags"]!(signedIn({ name: "Pré-treino" }));

    expect(createTag.execute).toHaveBeenCalledWith(USER_ID, { name: "Pré-treino" });
  });

  test("POST /tags should hand a missing body to the domain as a missing name", async () => {
    await handlers["post /tags"]!(signedIn(null));

    expect(createTag.execute).toHaveBeenCalledWith(USER_ID, { name: undefined });
  });

  test("POST /tags should refuse a request without a session", async () => {
    await expect(
      handlers["post /tags"]!({ params: {}, body: { name: "X" }, query: {}, cookies: {} }),
    ).rejects.toThrow(AuthenticationRequiredError);
    expect(createTag.execute).not.toHaveBeenCalled();
  });

  test("GET /tags should refuse a request without a session", async () => {
    await expect(
      handlers["get /tags"]!({ params: {}, body: null, query: {}, cookies: {} }),
    ).rejects.toThrow(AuthenticationRequiredError);
    expect(getTags.execute).not.toHaveBeenCalled();
  });

  test("PUT /tags/:tagId should rename the tag of the signed-in user", async () => {
    await handlers["put /tags/:tagId"]!(signedIn({ name: "Pós-treino" }, { tagId: "12" }));

    expect(updateTag.execute).toHaveBeenCalledWith(USER_ID, 12, { name: "Pós-treino" });
  });

  test("PUT /tags/:tagId should hand a missing body to the domain as a missing name", async () => {
    await handlers["put /tags/:tagId"]!(signedIn(null, { tagId: "12" }));

    expect(updateTag.execute).toHaveBeenCalledWith(USER_ID, 12, { name: undefined });
  });

  test("DELETE /tags/:tagId should delete the tag of the signed-in user", async () => {
    await handlers["delete /tags/:tagId"]!(signedIn(null, { tagId: "12" }));

    expect(deleteTag.execute).toHaveBeenCalledWith(USER_ID, 12);
  });

  test.each(["put", "delete"])("%s /tags/:tagId should refuse an invalid id", async (method) => {
    await expect(
      handlers[`${method} /tags/:tagId`]!(signedIn({ name: "X" }, { tagId: "abc" })),
    ).rejects.toThrow(new BadRequestError("Id invalid"));
    expect(updateTag.execute).not.toHaveBeenCalled();
    expect(deleteTag.execute).not.toHaveBeenCalled();
  });

  test.each(["put", "delete"])(
    "%s /tags/:tagId should refuse a request without a session",
    async (method) => {
      await expect(
        handlers[`${method} /tags/:tagId`]!({
          params: { tagId: "12" },
          body: { name: "X" },
          query: {},
          cookies: {},
        }),
      ).rejects.toThrow(AuthenticationRequiredError);
      expect(updateTag.execute).not.toHaveBeenCalled();
      expect(deleteTag.execute).not.toHaveBeenCalled();
    },
  );
});
