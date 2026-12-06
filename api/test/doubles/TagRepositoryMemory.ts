import TagRepository from "../../src/application/repository/TagRepository";
import Tag from "../../src/domain/entity/Tag";
import { TagAlreadyRegisteredError, TagInUseError } from "../../src/domain/error/DomainError";
import { SYSTEM_TAG_NAMES } from "./systemTags";

export default class TagRepositoryMemory implements TagRepository {
  private tags: Tag[] = SYSTEM_TAG_NAMES.map(
    (name, index) => new Tag({ id: index + 1, userId: null, name, position: index + 1 }),
  );
  private nextId = this.tags.length + 1;
  private tagIdsUsedInMeals = new Set<number>();

  addUserTag(userId: number, name: string): Tag {
    const tag = new Tag({ id: this.nextId++, userId, name, position: null });
    this.tags.push(tag);
    return tag;
  }

  systemTagNamed(name: (typeof SYSTEM_TAG_NAMES)[number]): Tag {
    return this.tags.find((tag) => tag.isSystem() && tag.getName() === name)!;
  }

  markAsUsedInMeal(tagId: number) {
    this.tagIdsUsedInMeals.add(tagId);
  }

  async saveTag(tag: Tag): Promise<{ tagId: number }> {
    this.refuseNameTakenByAnotherTag(tag);
    return { tagId: this.addUserTag(tag.getUserId()!, tag.getName()).getId()! };
  }

  async updateTag(tag: Tag): Promise<{ tagId: number }> {
    this.refuseNameTakenByAnotherTag(tag);
    this.tags = this.tags.map((existing) => (existing.getId() === tag.getId() ? tag : existing));
    return { tagId: tag.getId()! };
  }

  async deleteTag(userId: number, tagId: number): Promise<void> {
    if (await this.isTagInUse(tagId)) throw new TagInUseError();
    this.tags = this.tags.filter((tag) => tag.getId() !== tagId || tag.getUserId() !== userId);
  }

  async isTagInUse(tagId: number): Promise<boolean> {
    return this.tagIdsUsedInMeals.has(tagId);
  }

  async getVisibleTags(userId: number): Promise<Tag[]> {
    return this.tags.filter((tag) => tag.isVisibleTo(userId)).sort(byDayThenName);
  }

  async getVisibleTag(userId: number, tagId: number): Promise<Tag | null> {
    return this.tags.find((tag) => tag.getId() === tagId && tag.isVisibleTo(userId)) ?? null;
  }

  private refuseNameTakenByAnotherTag(tag: Tag) {
    const userId = tag.getUserId()!;
    const sameName = foldCaseAndAccents(tag.getName());
    const taken = this.tags.some(
      (existing) =>
        existing.getId() !== tag.getId() &&
        existing.isVisibleTo(userId) &&
        foldCaseAndAccents(existing.getName()) === sameName,
    );
    if (taken) throw new TagAlreadyRegisteredError();
  }
}

function byDayThenName(a: Tag, b: Tag): number {
  const position = (tag: Tag) => tag.getPosition() ?? Number.POSITIVE_INFINITY;
  return (
    position(a) - position(b) ||
    a.getName().localeCompare(b.getName(), "pt-BR", { sensitivity: "base" }) ||
    a.getId()! - b.getId()!
  );
}

function foldCaseAndAccents(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}
