import CreateTagUseCase, { TagInput } from "../../application/usecase/tag/CreateTag";
import DeleteTagUseCase from "../../application/usecase/tag/DeleteTag";
import GetTagsUseCase from "../../application/usecase/tag/GetTags";
import UpdateTagUseCase from "../../application/usecase/tag/UpdateTag";
import HandleId from "../http/HandleId";
import HttpServer from "../http/HttpServer";
import RequestAuthenticator from "../http/RequestAuthenticator";

export default class TagController {
  constructor(
    readonly httpServer: HttpServer,
    readonly authenticator: RequestAuthenticator,
    readonly getTags: GetTagsUseCase,
    readonly createTag: CreateTagUseCase,
    readonly updateTag: UpdateTagUseCase,
    readonly deleteTag: DeleteTagUseCase,
  ) {
    httpServer.register(
      "get",
      "/tags",
      authenticator.guard(async (_request, userId) => getTags.execute(userId)),
    );
    httpServer.register(
      "post",
      "/tags",
      authenticator.guard(async ({ body }, userId) => createTag.execute(userId, tagInputOf(body))),
      201,
    );
    httpServer.register(
      "put",
      "/tags/:tagId",
      authenticator.guard(async ({ params, body }, userId) => {
        const tagId = new HandleId(params.tagId);
        return updateTag.execute(userId, tagId.getValue(), tagInputOf(body));
      }),
    );
    httpServer.register(
      "delete",
      "/tags/:tagId",
      authenticator.guard(async ({ params }, userId) => {
        const tagId = new HandleId(params.tagId);
        return deleteTag.execute(userId, tagId.getValue());
      }),
    );
  }
}

function tagInputOf(body: unknown): TagInput {
  const { name } = (body ?? {}) as Partial<TagInput>;
  return { name } as TagInput;
}
