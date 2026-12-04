import { TagOutput, toTagOutput } from "../../mapper/TagOutputMapper";
import TagRepository from "../../repository/TagRepository";

export default class GetTagsUseCase {
  constructor(readonly tagRepository: TagRepository) {}

  async execute(userId: number): Promise<TagOutput[]> {
    const tags = await this.tagRepository.getVisibleTags(userId);
    return tags.map(toTagOutput);
  }
}
