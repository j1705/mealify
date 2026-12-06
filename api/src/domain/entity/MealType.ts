import { ValidationError } from "../error/DomainError";
import MealTypeName from "../vo/MealTypeName";

export type MealTypeProps = {
  id?: number;
  userId: number | null;
  name: string;
  position: number | null;
};

export default class MealType {
  private id: number | undefined;
  private userId: number | null;
  private name: MealTypeName;
  private position: number | null;

  constructor({ id, userId, name, position }: MealTypeProps) {
    this.id = id;
    this.userId = userId;
    this.name = new MealTypeName(name);
    this.position = position;
  }

  static create(userId: number, name: string) {
    return new MealType({ userId, name, position: null });
  }

  rename(name: string) {
    if (this.id === undefined)
      throw new ValidationError("Meal type must be persisted before rename");
    return new MealType({ id: this.id, userId: this.userId, name, position: this.position });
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
