import CreateMealUseCase from "../../application/usecase/meal/CreateMeal";
import { MealInput } from "../../application/usecase/meal/MealInput";
import DeleteMealUseCase from "../../application/usecase/meal/DeleteMeal";
import GetDailyTotalsUseCase from "../../application/usecase/meal/GetDailyTotals";
import GetDailyTotalsInRangeUseCase from "../../application/usecase/meal/GetDailyTotalsInRange";
import GetMealUseCase from "../../application/usecase/meal/GetMeal";
import GetMealsUseCase from "../../application/usecase/meal/GetMeals";
import UpdateMealUseCase from "../../application/usecase/meal/UpdateMeal";
import BadRequestError from "../http/BadRequestError";
import HandleDateFilter from "../http/HandleDateFilter";
import HandleDateRange from "../http/HandleDateRange";
import HandleId from "../http/HandleId";
import HandlePagination from "../http/HandlePagination";
import HandleMealTypeFilter from "../http/HandleMealTypeFilter";
import HttpServer from "../http/HttpServer";
import RequestAuthenticator from "../http/RequestAuthenticator";
import { isResourceId } from "../http/resourceId";

export default class MealController {
  constructor(
    readonly httpServer: HttpServer,
    readonly authenticator: RequestAuthenticator,
    readonly createMeal: CreateMealUseCase,
    readonly getMeals: GetMealsUseCase,
    readonly getMeal: GetMealUseCase,
    readonly updateMeal: UpdateMealUseCase,
    readonly deleteMeal: DeleteMealUseCase,
    readonly getDailyTotals: GetDailyTotalsUseCase,
    readonly getDailyTotalsInRange: GetDailyTotalsInRangeUseCase,
  ) {
    httpServer.register(
      "post",
      "/meals",
      authenticator.guard(async ({ body }, userId) => {
        validateMealBody(body);
        return createMeal.execute(userId, body);
      }),
      201,
    );
    httpServer.register(
      "get",
      "/meals",
      authenticator.guard(async ({ query }, userId) => {
        const pagination = new HandlePagination(query);
        const mealTypeId = new HandleMealTypeFilter(query.mealTypeId);
        const date = new HandleDateFilter(query.date);
        return getMeals.execute(userId, {
          ...pagination.getValue(),
          mealTypeId: mealTypeId.getValue(),
          date: date.getValue(),
        });
      }),
    );
    httpServer.register(
      "get",
      "/meals/totals",
      authenticator.guard(async ({ query }, userId) => {
        const date = new HandleDateFilter(query.date).getValue();
        if (date === undefined) throw new BadRequestError("Date is required");
        return getDailyTotals.execute(userId, date);
      }),
    );
    httpServer.register(
      "get",
      "/meals/daily-totals",
      authenticator.guard(async ({ query }, userId) => {
        const { from, to } = new HandleDateRange(query.from, query.to).getValue();
        return getDailyTotalsInRange.execute(userId, from, to);
      }),
    );
    httpServer.register(
      "get",
      "/meals/:mealId",
      authenticator.guard(async ({ params }, userId) => {
        const mealId = new HandleId(params.mealId);
        return getMeal.execute(userId, mealId.getValue());
      }),
    );
    httpServer.register(
      "put",
      "/meals/:mealId",
      authenticator.guard(async ({ params, body }, userId) => {
        const mealId = new HandleId(params.mealId);
        validateMealBody(body);
        return updateMeal.execute(userId, mealId.getValue(), body);
      }),
    );
    httpServer.register(
      "delete",
      "/meals/:mealId",
      authenticator.guard(async ({ params }, userId) => {
        const mealId = new HandleId(params.mealId);
        return deleteMeal.execute(userId, mealId.getValue());
      }),
    );
  }
}

function validateMealBody(body: unknown): asserts body is MealInput {
  const { mealTypeId, items } = (body ?? {}) as Partial<Record<keyof MealInput, unknown>>;
  validateItems(items);
  if (!isResourceId(mealTypeId)) throw new BadRequestError("Invalid meal type id");
}

function validateItems(items: unknown) {
  if (!Array.isArray(items)) throw new BadRequestError("Items must be an array");
  for (const item of items) {
    if (!isResourceId(item?.itemId)) throw new BadRequestError("Invalid item id");
    if (typeof item.quantity !== "number") throw new BadRequestError("Invalid item quantity");
  }
}
