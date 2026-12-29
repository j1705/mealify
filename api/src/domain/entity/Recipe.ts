import { ValidationError } from "../error/DomainError";
import totalNutrients, { TotalNutrients } from "../service/totalNutrients";
import Name from "../vo/Name";
import Servings from "../vo/Servings";
import RecipeItem from "./RecipeItem";

export type RecipeProps = {
  id?: number;
  userId: number;
  name: string;
  servings: number;
  items: RecipeItem[];
  createdAt: Date;
};

export type RecipeChanges = Pick<RecipeProps, "name" | "servings" | "items">;

export type CreateRecipeProps = RecipeChanges & Pick<RecipeProps, "userId">;

export default class Recipe {
  private id: number | undefined;
  private userId: number;
  private name: Name;
  private servings: Servings;
  private items: RecipeItem[];
  private createdAt: Date;

  constructor({ id, userId, name, servings, items, createdAt }: RecipeProps) {
    if (items.length === 0) throw new ValidationError("Recipe must have at least one item");
    if (hasRepeatedItem(items)) throw new ValidationError("Recipe must not repeat an item");
    this.id = id;
    this.userId = userId;
    this.name = new Name(name);
    this.servings = new Servings(servings);
    this.items = items;
    this.createdAt = createdAt;
  }

  static create(props: CreateRecipeProps, createdAt: Date) {
    return new Recipe({ ...props, createdAt });
  }

  update(changes: RecipeChanges) {
    if (this.id === undefined) throw new ValidationError("Recipe must be persisted before update");
    return new Recipe({
      ...changes,
      id: this.id,
      userId: this.userId,
      createdAt: this.createdAt,
    });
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

  getServings() {
    return this.servings.getValue();
  }

  getItems() {
    return this.items;
  }

  getNutrientsPerServing(): TotalNutrients {
    const { calories, carbohydrate, protein, fat, fiber } = totalNutrients(
      this.items.map((item) => item.getNutrients()),
    );
    const perServing = (amount: number) => amount / this.getServings();
    return {
      calories: perServing(calories),
      carbohydrate: perServing(carbohydrate),
      protein: perServing(protein),
      fat: perServing(fat),
      fiber: { ...fiber, amount: fiber.amount === null ? null : perServing(fiber.amount) },
    };
  }

  getCreatedAt() {
    return this.createdAt;
  }
}

function hasRepeatedItem(items: RecipeItem[]): boolean {
  return new Set(items.map((item) => item.getItemId())).size < items.length;
}
