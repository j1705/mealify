import { TagOutput, toTagOutput } from "../../mapper/TagOutputMapper";
import TagRepository from "../../repository/TagRepository";
import findOwnTag from "../../service/findOwnTag";
import { TagInput } from "./CreateTag";

export default class UpdateTagUseCase {
  constructor(readonly tagRepository: TagRepository) {}

  async execute(userId: number, tagId: number, { name }: TagInput): Promise<TagOutput> {
    const tag = await findOwnTag(this.tagRepository, userId, tagId);
    const renamed = tag.rename(name);
    await this.tagRepository.updateTag(renamed);
    return toTagOutput(renamed);
  }
}
