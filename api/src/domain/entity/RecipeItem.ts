import { ValidationError } from "../error/DomainError";
import calculateNutrients, { ItemNutrients } from "../service/calculateNutrients";
import Quantity from "../vo/Quantity";
import Item from "./Item";

export default class RecipeItem {
  private constructor(
    private readonly itemId: number,
    private readonly item: Item,
    private readonly quantity: Quantity,
  ) {}

  static create(item: Item, quantity: number) {
    const itemId = item.getId();
    if (itemId === undefined) throw new ValidationError("Item must be persisted before use");
    return new RecipeItem(itemId, item, new Quantity(quantity));
  }

  getItemId() {
    return this.itemId;
  }

  getName() {
    return this.item.getName();
  }

  getUnit() {
    return this.item.getUnit();
  }

  getQuantity() {
    return this.quantity.getValue();
  }

  getNutrients(): ItemNutrients {
    return calculateNutrients(this.item, this.getQuantity());
  }
}
