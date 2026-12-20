import GetUserGoalsUseCase from "../../application/usecase/goals/GetUserGoals";
import UpdateUserGoalsUseCase, {
  UserGoalsInput,
} from "../../application/usecase/goals/UpdateUserGoals";
import BadRequestError from "../http/BadRequestError";
import HttpServer from "../http/HttpServer";
import RequestAuthenticator from "../http/RequestAuthenticator";

export default class GoalsController {
  constructor(
    readonly httpServer: HttpServer,
    readonly authenticator: RequestAuthenticator,
    readonly getUserGoals: GetUserGoalsUseCase,
    readonly updateUserGoals: UpdateUserGoalsUseCase,
  ) {
    httpServer.register(
      "get",
      "/goals",
      authenticator.guard(async (_request, userId) => getUserGoals.execute(userId)),
    );
    httpServer.register(
      "put",
      "/goals",
      authenticator.guard(async ({ body }, userId) => {
        validateGoalsBody(body);
        return updateUserGoals.execute(userId, body);
      }),
    );
  }
}

function validateGoalsBody(body: unknown): asserts body is UserGoalsInput {
  const isObject = typeof body === "object" && body !== null && !Array.isArray(body);
  if (!isObject) throw new BadRequestError("Goals must be an object");
}
