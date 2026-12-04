import CreateTagUseCase, { TagInput } from "../../application/usecase/tag/CreateTag";
import GetTagsUseCase from "../../application/usecase/tag/GetTags";
import HttpServer from "../http/HttpServer";
import RequestAuthenticator from "../http/RequestAuthenticator";

export default class TagController {
  constructor(
    readonly httpServer: HttpServer,
    readonly authenticator: RequestAuthenticator,
    readonly getTags: GetTagsUseCase,
    readonly createTag: CreateTagUseCase,
  ) {
    httpServer.register(
      "get",
      "/tags",
      authenticator.guard(async (_request, userId) => getTags.execute(userId)),
    );
    httpServer.register(
      "post",
      "/tags",
      authenticator.guard(async ({ body }, userId) =>
        createTag.execute(userId, (body ?? {}) as TagInput),
      ),
      201,
    );
  }
}
