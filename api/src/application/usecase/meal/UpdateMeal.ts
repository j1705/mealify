import { MealNotFoundError } from "../../../domain/error/DomainError";
import { ItemReader } from "../../repository/ItemRepository";
import MealRepository from "../../repository/MealRepository";
import { TagReader } from "../../repository/TagRepository";
import buildMealItems from "../../service/buildMealItems";
import findVisibleTag from "../../service/findVisibleTag";
import {
  MealMutationOutput,
  toMealItemsOutput,
  toNutrientsOutput,
} from "../../mapper/MealOutputMapper";
import { MealInput } from "./MealInput";

export default class UpdateMealUseCase {
  constructor(
    readonly mealRepository: MealRepository,
    readonly itemReader: ItemReader,
    readonly tagReader: TagReader,
  ) {}

  async execute(
    userId: number,
    mealId: number,
    { tagId, description, date, items }: MealInput,
  ): Promise<MealMutationOutput> {
    const existingMeal = await this.mealRepository.getMealById(userId, mealId);
    if (!existingMeal) throw new MealNotFoundError();

    const mealItems = await buildMealItems(this.itemReader, items);
    const tag = await findVisibleTag(this.tagReader, userId, tagId);
    const meal = existingMeal.update({
      tag,
      description,
      date,
      items: mealItems,
    });
    await this.mealRepository.updateMeal(meal);

    return {
      message: "Meal updated!",
      mealId,
      ...toNutrientsOutput(meal),
      items: toMealItemsOutput(meal),
    };
  }
}
