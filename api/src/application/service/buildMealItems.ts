import MealItem from "../../domain/entity/MealItem";
import { ItemReader } from "../repository/ItemRepository";
import findItemsWithQuantity, { ItemQuantityInput } from "./findItemsWithQuantity";

export default async function buildMealItems(
  itemReader: ItemReader,
  items: ItemQuantityInput[],
): Promise<MealItem[]> {
  const found = await findItemsWithQuantity(itemReader, items);
  return found.map(({ item, quantity }) => MealItem.create(item, quantity));
}
