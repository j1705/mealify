import Tag from "../../domain/entity/Tag";

export interface TagReader {
  getVisibleTag(userId: number, tagId: number): Promise<Tag | null>;
}

export default interface TagRepository extends TagReader {
  getVisibleTags(userId: number): Promise<Tag[]>;
  saveTag(tag: Tag): Promise<{ tagId: number }>;
  updateTag(tag: Tag): Promise<{ tagId: number }>;
  deleteTag(userId: number, tagId: number): Promise<void>;
  isTagInUse(tagId: number): Promise<boolean>;
}
