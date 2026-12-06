import { ValidationError } from "../error/DomainError";
import TagName from "../vo/TagName";

export type TagProps = {
  id?: number;
  userId: number | null;
  name: string;
  position: number | null;
};

export default class Tag {
  private id: number | undefined;
  private userId: number | null;
  private name: TagName;
  private position: number | null;

  constructor({ id, userId, name, position }: TagProps) {
    this.id = id;
    this.userId = userId;
    this.name = new TagName(name);
    this.position = position;
  }

  static create(userId: number, name: string) {
    return new Tag({ userId, name, position: null });
  }

  rename(name: string) {
    if (this.id === undefined) throw new ValidationError("Tag must be persisted before rename");
    return new Tag({ id: this.id, userId: this.userId, name, position: this.position });
  }

  isSystem() {
    return this.userId === null;
  }

  isVisibleTo(userId: number) {
    return this.isSystem() || this.userId === userId;
  }

  getId() {
    return this.id;
  }

  getUserId() {
    return this.userId;
  }

  getName() {
    return this.name.getValue();
  }

  getPosition() {
    return this.position;
  }
}
