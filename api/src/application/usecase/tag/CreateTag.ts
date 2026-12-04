import Tag from "../../../domain/entity/Tag";
import { TagOutput, toTagOutput } from "../../mapper/TagOutputMapper";
import TagRepository from "../../repository/TagRepository";

export type TagInput = { name: string };

export default class CreateTagUseCase {
  constructor(readonly tagRepository: TagRepository) {}

  async execute(userId: number, { name }: TagInput): Promise<TagOutput> {
    const tag = Tag.create(userId, name);
    const { tagId } = await this.tagRepository.saveTag(tag);
    return { ...toTagOutput(tag), id: tagId };
  }
}
