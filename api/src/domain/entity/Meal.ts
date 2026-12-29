import { ValidationError } from "../error/DomainError";
import { Nutrients } from "../service/calculateNutrients";
import totalFiber from "../service/totalFiber";
import totalNutrients from "../service/totalNutrients";
import Calories from "../vo/Calories";
import Description from "../vo/Description";
import Macronutrients from "../vo/Macronutrients";
import MealDate from "../vo/MealDate";
import MealTypeName from "../vo/MealTypeName";
import MealItem from "./MealItem";
import MealRecipe from "./MealRecipe";
import MealType from "./MealType";

export type MealTypeSummary = { id: number; name: string };

export type MealProps = Nutrients & {
  id?: number;
  userId: number;
  mealType: MealTypeSummary;
  description: string | null;
  date: string;
  items: MealItem[];
  recipes?: MealRecipe[];
  createdAt: Date;
};

export type MealChanges = Pick<MealProps, "date" | "items" | "recipes"> & {
  mealType: MealType;
  description?: string | null | undefined;
};

export type CreateMealProps = MealChanges & Pick<MealProps, "userId">;

export default class Meal {
  private id: number | undefined;
  private userId: number;
  private mealTypeId: number;
  private mealTypeName: MealTypeName;
  private description: Description | null;
  private date: MealDate;
  private items: MealItem[];
  private recipes: MealRecipe[];
  private calories: Calories;
  private macronutrients: Macronutrients;
  private createdAt: Date;

  constructor({
    id,
    userId,
    mealType,
    description,
    date,
    items,
    recipes = [],
    calories,
    carbohydrate,
    protein,
    fat,
    createdAt,
  }: MealProps) {
    this.id = id;
    this.userId = userId;
    this.mealTypeId = mealType.id;
    this.mealTypeName = new MealTypeName(mealType.name);
    this.description = description ? new Description(description) : null;
    this.date = new MealDate(date);
    this.items = items;
    this.recipes = recipes;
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
    recipes = [],
    description,
    mealType,
    ...props
  }: CreateMealProps & Pick<MealProps, "id" | "createdAt">) {
    const allItems = everyItem(items, recipes);
    if (allItems.length === 0) throw new ValidationError("Meal must have at least one item");
    const mealTypeId = mealType.getId();
    if (mealTypeId === undefined)
      throw new ValidationError("Meal type must be persisted before use");
    if (!mealType.isVisibleTo(props.userId))
      throw new ValidationError("Meal type must be visible to the meal owner");
    const { calories, carbohydrate, protein, fat } = totalNutrients(
      allItems.map((item) => item.getNutrients()),
    );
    return new Meal({
      ...props,
      mealType: { id: mealTypeId, name: mealType.getName() },
      description: description ?? null,
      items,
      recipes,
      calories,
      carbohydrate,
      protein,
      fat,
    });
  }

  getId() {
    return this.id;
  }

  getUserId() {
    return this.userId;
  }

  getMealType(): MealTypeSummary {
    return { id: this.mealTypeId, name: this.mealTypeName.getValue() };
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

  getRecipes() {
    return this.recipes;
  }

  getAllItems() {
    return everyItem(this.items, this.recipes);
  }

  getCalories() {
    return this.calories.getValue();
  }

  getMacronutrients() {
    return this.macronutrients.toValues();
  }

  getFiber() {
    return totalFiber(this.getAllItems().map((item) => item.getFiber()));
  }

  getCreatedAt() {
    return this.createdAt;
  }
}

function everyItem(items: MealItem[], recipes: MealRecipe[]): MealItem[] {
  return [...items, ...recipes.flatMap((recipe) => recipe.getItems())];
}
