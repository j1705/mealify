import GetTagsUseCase from "../../application/usecase/tag/GetTags";
import HttpServer from "../http/HttpServer";
import RequestAuthenticator from "../http/RequestAuthenticator";

export default class TagController {
  constructor(
    readonly httpServer: HttpServer,
    readonly authenticator: RequestAuthenticator,
    readonly getTags: GetTagsUseCase,
  ) {
    httpServer.register(
      "get",
      "/tags",
      authenticator.guard(async (_request, userId) => getTags.execute(userId)),
    );
  }
}
