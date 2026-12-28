import ItemRepository from "../../src/application/repository/ItemRepository";
import Item from "../../src/domain/entity/Item";
import { ItemAlreadyRegisteredError } from "../../src/domain/error/DomainError";

export type RegisteredItems = { created: string[]; skipped: string[] };

export default async function registerItems(
  repository: ItemRepository,
  items: Item[],
): Promise<RegisteredItems> {
  const created: string[] = [];
  const skipped: string[] = [];
  for (const item of items) {
    try {
      await repository.saveItem(item);
      created.push(item.getName());
    } catch (error) {
      if (!(error instanceof ItemAlreadyRegisteredError)) throw error;
      skipped.push(item.getName());
    }
  }
  return { created, skipped };
}
