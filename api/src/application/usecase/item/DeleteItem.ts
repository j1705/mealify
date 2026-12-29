import {
  ItemNotFoundError,
  ItemUsedInMealError,
  ItemUsedInRecipeError,
} from "../../../domain/error/DomainError";
import ItemRepository from "../../repository/ItemRepository";

export default class DeleteItemUseCase {
  constructor(readonly itemRepository: ItemRepository) {}

  async execute(itemId: number): Promise<OutputDeleteItem> {
    const item = await this.itemRepository.getItemById(itemId);
    if (!item) throw new ItemNotFoundError();
    if (await this.itemRepository.isUsedInMeals(itemId)) throw new ItemUsedInMealError();
    if (await this.itemRepository.isUsedInRecipes(itemId)) throw new ItemUsedInRecipeError();
    await this.itemRepository.deleteItem(itemId);
    return {
      message: "Item deleted!",
    };
  }
}

type OutputDeleteItem = {
  message: string;
};
