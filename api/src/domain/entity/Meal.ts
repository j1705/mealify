import { ValidationError } from "../error/DomainError";
import { Nutrients } from "../service/calculateNutrients";
import Calories from "../vo/Calories";
import Description from "../vo/Description";
import Macronutrients from "../vo/Macronutrients";
import MealDate from "../vo/MealDate";
import TagName from "../vo/TagName";
import MealItem from "./MealItem";
import Tag from "./Tag";

export type MealTag = { id: number; name: string };

export type MealProps = Nutrients & {
  id?: number;
  userId: number;
  tag: MealTag;
  description: string | null;
  date: string;
  items: MealItem[];
  createdAt: Date;
};

export type MealChanges = Pick<MealProps, "date" | "items"> & {
  tag: Tag;
  description?: string | null | undefined;
};

export type CreateMealProps = MealChanges & Pick<MealProps, "userId">;

export default class Meal {
  private id: number | undefined;
  private userId: number;
  private tagId: number;
  private tagName: TagName;
  private description: Description | null;
  private date: MealDate;
  private items: MealItem[];
  private calories: Calories;
  private macronutrients: Macronutrients;
  private createdAt: Date;

  constructor({
    id,
    userId,
    tag,
    description,
    date,
    items,
    calories,
    carbohydrate,
    protein,
    fat,
    createdAt,
  }: MealProps) {
    this.id = id;
    this.userId = userId;
    this.tagId = tag.id;
    this.tagName = new TagName(tag.name);
    this.description = description ? new Description(description) : null;
    this.date = new MealDate(date);
    this.items = items;
    this.calories = new Calories(calories);
    this.macronutrients = new Macronutrients({ carbohydrate, protein, fat });
    this.createdAt = createdAt;
  }

  static create(props: CreateMealProps, createdAt: Date) {
    return Meal.build({ ...props, createdAt });
  }

  update(changes: MealChanges) {
    if (this.id === undefined) throw new ValidationError("Meal must be persisted before update");
    return Meal.build({ ...changes, id: this.id, userId: this.userId, createdAt: this.createdAt });
  }

  private static build({
    items,
    description,
    tag,
    ...props
  }: CreateMealProps & Pick<MealProps, "id" | "createdAt">) {
    if (items.length === 0) throw new ValidationError("Meal must have at least one item");
    const tagId = tag.getId();
    if (tagId === undefined) throw new ValidationError("Tag must be persisted before use");
    if (!tag.isVisibleTo(props.userId))
      throw new ValidationError("Tag must be visible to the meal owner");
    const total = (getValue: (item: MealItem) => number) =>
      items.reduce((sum, item) => sum + getValue(item), 0);
    return new Meal({
      ...props,
      tag: { id: tagId, name: tag.getName() },
      description: description ?? null,
      items,
      calories: total((item) => item.getCalories()),
      carbohydrate: total((item) => item.getMacronutrients().carbohydrate),
      protein: total((item) => item.getMacronutrients().protein),
      fat: total((item) => item.getMacronutrients().fat),
    });
  }

  getId() {
    return this.id;
  }

  getUserId() {
    return this.userId;
  }

  getTag(): MealTag {
    return { id: this.tagId, name: this.tagName.getValue() };
  }

  getDescription() {
    return this.description?.getValue() ?? null;
  }

  getDate() {
    return this.date.getValue();
  }

  getItems() {
    return this.items;
  }

  getCalories() {
    return this.calories.getValue();
  }

  getMacronutrients() {
    return this.macronutrients.toValues();
  }

  getCreatedAt() {
    return this.createdAt;
  }
}
