import TagRepository from "../../src/application/repository/TagRepository";
import Tag from "../../src/domain/entity/Tag";
import { TagAlreadyRegisteredError } from "../../src/domain/error/DomainError";
import { SYSTEM_TAG_NAMES } from "./systemTags";

export default class TagRepositoryMemory implements TagRepository {
  private tags: Tag[] = SYSTEM_TAG_NAMES.map(
    (name, index) => new Tag({ id: index + 1, userId: null, name, position: index + 1 }),
  );
  private nextId = this.tags.length + 1;

  addUserTag(userId: number, name: string): Tag {
    const tag = new Tag({ id: this.nextId++, userId, name, position: null });
    this.tags.push(tag);
    return tag;
  }

  systemTagNamed(name: (typeof SYSTEM_TAG_NAMES)[number]): Tag {
    return this.tags.find((tag) => tag.isSystem() && tag.getName() === name)!;
  }

  async saveTag(tag: Tag): Promise<{ tagId: number }> {
    const userId = tag.getUserId()!;
    const sameName = foldCaseAndAccents(tag.getName());
    const taken = this.tags.some(
      (existing) =>
        existing.isVisibleTo(userId) && foldCaseAndAccents(existing.getName()) === sameName,
    );
    if (taken) throw new TagAlreadyRegisteredError();
    return { tagId: this.addUserTag(userId, tag.getName()).getId()! };
  }

  async getVisibleTags(userId: number): Promise<Tag[]> {
    return this.tags.filter((tag) => tag.isVisibleTo(userId)).sort(byDayThenName);
  }

  async getVisibleTag(userId: number, tagId: number): Promise<Tag | null> {
    return this.tags.find((tag) => tag.getId() === tagId && tag.isVisibleTo(userId)) ?? null;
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
