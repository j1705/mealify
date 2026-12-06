import { MealNotFoundError } from "../../../domain/error/DomainError";
import { ItemReader } from "../../repository/ItemRepository";
import MealRepository from "../../repository/MealRepository";
import { MealTypeReader } from "../../repository/MealTypeRepository";
import buildMealItems from "../../service/buildMealItems";
import findVisibleMealType from "../../service/findVisibleMealType";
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
    readonly mealTypeReader: MealTypeReader,
  ) {}

  async execute(
    userId: number,
    mealId: number,
    { mealTypeId, description, date, items }: MealInput,
  ): Promise<MealMutationOutput> {
    const existingMeal = await this.mealRepository.getMealById(userId, mealId);
    if (!existingMeal) throw new MealNotFoundError();

    const mealItems = await buildMealItems(this.itemReader, items);
    const mealType = await findVisibleMealType(this.mealTypeReader, userId, mealTypeId);
    const meal = existingMeal.update({
      mealType,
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
