import Tag from "../../domain/entity/Tag";
import { TagNotFoundError } from "../../domain/error/DomainError";
import { TagReader } from "../repository/TagRepository";

export default async function findVisibleTag(
  tagReader: TagReader,
  userId: number,
  tagId: number,
): Promise<Tag> {
  const tag = await tagReader.getVisibleTag(userId, tagId);
  if (!tag) throw new TagNotFoundError();
  return tag;
}
