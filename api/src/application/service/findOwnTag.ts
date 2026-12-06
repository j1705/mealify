import Tag from "../../domain/entity/Tag";
import { TagNotFoundError } from "../../domain/error/DomainError";
import { TagReader } from "../repository/TagRepository";
import findVisibleTag from "./findVisibleTag";

export default async function findOwnTag(
  tagReader: TagReader,
  userId: number,
  tagId: number,
): Promise<Tag> {
  const tag = await findVisibleTag(tagReader, userId, tagId);
  if (tag.isSystem()) throw new TagNotFoundError();
  return tag;
}
