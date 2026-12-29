import { ValidationError } from "../error/DomainError";
import totalNutrients, { TotalNutrients } from "../service/totalNutrients";
import Name from "../vo/Name";
import Portions from "../vo/Portions";
import MealItem from "./MealItem";

export type MealRecipeProps = {
  recipeId: number | null;
  name: string;
  portions: number;
  customized: boolean;
  items: MealItem[];
};

export default class MealRecipe {
  private recipeId: number | null;
  private name: Name;
  private portions: Portions;
  private customized: boolean;
  private items: MealItem[];

  constructor({ recipeId, name, portions, customized, items }: MealRecipeProps) {
    if (items.length === 0) throw new ValidationError("Meal recipe must have at least one item");
    this.recipeId = recipeId;
    this.name = new Name(name);
    this.portions = new Portions(portions);
    this.customized = customized;
    this.items = items;
  }

  getRecipeId() {
    return this.recipeId;
  }

  getName() {
    return this.name.getValue();
  }

  getPortions() {
    return this.portions.getValue();
  }

  isCustomized() {
    return this.customized;
  }

  getItems() {
    return this.items;
  }

  getNutrients(): TotalNutrients {
    return totalNutrients(this.items.map((item) => item.getNutrients()));
  }
}
