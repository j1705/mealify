import Clock from "../../clock/Clock";
import Meal from "../../../domain/entity/Meal";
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

export default class CreateMealUseCase {
  constructor(
    readonly mealRepository: MealRepository,
    readonly itemReader: ItemReader,
    readonly mealTypeReader: MealTypeReader,
    readonly clock: Clock,
  ) {}

  async execute(
    userId: number,
    { mealTypeId, description, date, items }: MealInput,
  ): Promise<MealMutationOutput> {
    const mealItems = await buildMealItems(this.itemReader, items);
    const mealType = await findVisibleMealType(this.mealTypeReader, userId, mealTypeId);
    const meal = Meal.create(
      { userId, mealType, description, date, items: mealItems },
      this.clock.now(),
    );
    const { mealId } = await this.mealRepository.saveMeal(meal);

    return {
      message: "Meal created!",
      mealId,
      ...toNutrientsOutput(meal),
      items: toMealItemsOutput(meal),
    };
  }
}
