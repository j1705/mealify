import AuthenticateUseCase from "../../../src/application/usecase/auth/Authenticate";
import CreateMealTypeUseCase from "../../../src/application/usecase/mealType/CreateMealType";
import DeleteMealTypeUseCase from "../../../src/application/usecase/mealType/DeleteMealType";
import GetMealTypesUseCase from "../../../src/application/usecase/mealType/GetMealTypes";
import UpdateMealTypeUseCase from "../../../src/application/usecase/mealType/UpdateMealType";
import { AuthenticationRequiredError } from "../../../src/domain/error/DomainError";
import MealTypeController from "../../../src/infra/controller/MealTypeController";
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

describe("MealTypeController", () => {
  let handlers: Record<string, HttpCallback>;
  let getMealTypes: { execute: jest.Mock };
  let createMealType: { execute: jest.Mock };
  let updateMealType: { execute: jest.Mock };
  let deleteMealType: { execute: jest.Mock };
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
    getMealTypes = { execute: jest.fn().mockResolvedValue([]) };
    createMealType = { execute: jest.fn() };
    updateMealType = { execute: jest.fn() };
    deleteMealType = { execute: jest.fn() };
    new MealTypeController(
      httpServer,
      new RequestAuthenticator(authenticate, new SessionCookie(false)),
      getMealTypes as unknown as GetMealTypesUseCase,
      createMealType as unknown as CreateMealTypeUseCase,
      updateMealType as unknown as UpdateMealTypeUseCase,
      deleteMealType as unknown as DeleteMealTypeUseCase,
    );
  });

  test("GET /meal-types should list the meal types of the signed-in user", async () => {
    await handlers["get /meal-types"]!({
      params: {},
      body: null,
      query: {},
      cookies: { [SESSION_COOKIE_NAME]: "token" },
    });

    expect(getMealTypes.execute).toHaveBeenCalledWith(USER_ID);
  });

  test("POST /meal-types should create a meal type for the signed-in user", async () => {
    await handlers["post /meal-types"]!(signedIn({ name: "Pré-treino" }));

    expect(createMealType.execute).toHaveBeenCalledWith(USER_ID, { name: "Pré-treino" });
  });

  test("POST /meal-types should hand a missing body to the domain as a missing name", async () => {
    await handlers["post /meal-types"]!(signedIn(null));

    expect(createMealType.execute).toHaveBeenCalledWith(USER_ID, { name: undefined });
  });

  test("POST /meal-types should refuse a request without a session", async () => {
    await expect(
      handlers["post /meal-types"]!({ params: {}, body: { name: "X" }, query: {}, cookies: {} }),
    ).rejects.toThrow(AuthenticationRequiredError);
    expect(createMealType.execute).not.toHaveBeenCalled();
  });

  test("GET /meal-types should refuse a request without a session", async () => {
    await expect(
      handlers["get /meal-types"]!({ params: {}, body: null, query: {}, cookies: {} }),
    ).rejects.toThrow(AuthenticationRequiredError);
    expect(getMealTypes.execute).not.toHaveBeenCalled();
  });

  test("PUT /meal-types/:mealTypeId should rename the meal type of the signed-in user", async () => {
    await handlers["put /meal-types/:mealTypeId"]!(
      signedIn({ name: "Pós-treino" }, { mealTypeId: "12" }),
    );

    expect(updateMealType.execute).toHaveBeenCalledWith(USER_ID, 12, { name: "Pós-treino" });
  });

  test("PUT /meal-types/:mealTypeId should hand a missing body to the domain as a missing name", async () => {
    await handlers["put /meal-types/:mealTypeId"]!(signedIn(null, { mealTypeId: "12" }));

    expect(updateMealType.execute).toHaveBeenCalledWith(USER_ID, 12, { name: undefined });
  });

  test("DELETE /meal-types/:mealTypeId should delete the meal type of the signed-in user", async () => {
    await handlers["delete /meal-types/:mealTypeId"]!(signedIn(null, { mealTypeId: "12" }));

    expect(deleteMealType.execute).toHaveBeenCalledWith(USER_ID, 12);
  });

  test.each(["put", "delete"])(
    "%s /meal-types/:mealTypeId should refuse an invalid id",
    async (method) => {
      await expect(
        handlers[`${method} /meal-types/:mealTypeId`]!(
          signedIn({ name: "X" }, { mealTypeId: "abc" }),
        ),
      ).rejects.toThrow(new BadRequestError("Id invalid"));
      expect(updateMealType.execute).not.toHaveBeenCalled();
      expect(deleteMealType.execute).not.toHaveBeenCalled();
    },
  );

  test.each(["put", "delete"])(
    "%s /meal-types/:mealTypeId should refuse a request without a session",
    async (method) => {
      await expect(
        handlers[`${method} /meal-types/:mealTypeId`]!({
          params: { mealTypeId: "12" },
          body: { name: "X" },
          query: {},
          cookies: {},
        }),
      ).rejects.toThrow(AuthenticationRequiredError);
      expect(updateMealType.execute).not.toHaveBeenCalled();
      expect(deleteMealType.execute).not.toHaveBeenCalled();
    },
  );
});
