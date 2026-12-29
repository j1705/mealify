import Item from "../../domain/entity/Item";
import { ItemNotFoundError } from "../../domain/error/DomainError";
import Quantity from "../../domain/vo/Quantity";
import { ItemReader } from "../repository/ItemRepository";

export type ItemQuantityInput = {
  itemId: number;
  quantity: number;
};

export type ItemWithQuantity = { item: Item; quantity: number };

export default async function findItemsWithQuantity(
  itemReader: ItemReader,
  items: ItemQuantityInput[],
): Promise<ItemWithQuantity[]> {
  const validated = items.map(({ itemId, quantity }) => ({
    itemId,
    quantity: new Quantity(quantity).getValue(),
  }));
  const found: ItemWithQuantity[] = [];
  for (const { itemId, quantity } of validated) {
    const item = await itemReader.getItemById(itemId);
    if (!item) throw new ItemNotFoundError();
    found.push({ item, quantity });
  }
  return found;
}
