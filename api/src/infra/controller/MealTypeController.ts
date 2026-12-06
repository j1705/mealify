import CreateMealTypeUseCase, {
  MealTypeInput,
} from "../../application/usecase/mealType/CreateMealType";
import DeleteMealTypeUseCase from "../../application/usecase/mealType/DeleteMealType";
import GetMealTypesUseCase from "../../application/usecase/mealType/GetMealTypes";
import UpdateMealTypeUseCase from "../../application/usecase/mealType/UpdateMealType";
import HandleId from "../http/HandleId";
import HttpServer from "../http/HttpServer";
import RequestAuthenticator from "../http/RequestAuthenticator";

export default class MealTypeController {
  constructor(
    readonly httpServer: HttpServer,
    readonly authenticator: RequestAuthenticator,
    readonly getMealTypes: GetMealTypesUseCase,
    readonly createMealType: CreateMealTypeUseCase,
    readonly updateMealType: UpdateMealTypeUseCase,
    readonly deleteMealType: DeleteMealTypeUseCase,
  ) {
    httpServer.register(
      "get",
      "/meal-types",
      authenticator.guard(async (_request, userId) => getMealTypes.execute(userId)),
    );
    httpServer.register(
      "post",
      "/meal-types",
      authenticator.guard(async ({ body }, userId) =>
        createMealType.execute(userId, mealTypeInputOf(body)),
      ),
      201,
    );
    httpServer.register(
      "put",
      "/meal-types/:mealTypeId",
      authenticator.guard(async ({ params, body }, userId) => {
        const mealTypeId = new HandleId(params.mealTypeId);
        return updateMealType.execute(userId, mealTypeId.getValue(), mealTypeInputOf(body));
      }),
    );
    httpServer.register(
      "delete",
      "/meal-types/:mealTypeId",
      authenticator.guard(async ({ params }, userId) => {
        const mealTypeId = new HandleId(params.mealTypeId);
        return deleteMealType.execute(userId, mealTypeId.getValue());
      }),
    );
  }
}

function mealTypeInputOf(body: unknown): MealTypeInput {
  const { name } = (body ?? {}) as Partial<MealTypeInput>;
  return { name } as MealTypeInput;
}
