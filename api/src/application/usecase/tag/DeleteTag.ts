import { TagInUseError } from "../../../domain/error/DomainError";
import TagRepository from "../../repository/TagRepository";
import findOwnTag from "../../service/findOwnTag";

export type DeleteTagOutput = { message: string };

export default class DeleteTagUseCase {
  constructor(readonly tagRepository: TagRepository) {}

  async execute(userId: number, tagId: number): Promise<DeleteTagOutput> {
    await findOwnTag(this.tagRepository, userId, tagId);
    if (await this.tagRepository.isTagInUse(tagId)) throw new TagInUseError();
    await this.tagRepository.deleteTag(userId, tagId);
    return { message: "Tag deleted!" };
  }
}
