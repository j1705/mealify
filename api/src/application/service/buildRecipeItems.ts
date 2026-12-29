import RecipeItem from "../../domain/entity/RecipeItem";
import { ItemReader } from "../repository/ItemRepository";
import findItemsWithQuantity, { ItemQuantityInput } from "./findItemsWithQuantity";

export default async function buildRecipeItems(
  itemReader: ItemReader,
  items: ItemQuantityInput[],
): Promise<RecipeItem[]> {
  const found = await findItemsWithQuantity(itemReader, items);
  return found.map(({ item, quantity }) => RecipeItem.create(item, quantity));
}
