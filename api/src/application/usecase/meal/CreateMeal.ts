import Clock from "../../clock/Clock";
import Meal from "../../../domain/entity/Meal";
import { ItemReader } from "../../repository/ItemRepository";
import MealRepository from "../../repository/MealRepository";
import { MealTypeReader } from "../../repository/MealTypeRepository";
import { RecipeReader } from "../../repository/RecipeRepository";
import buildMealContents from "../../service/buildMealContents";
import findVisibleMealType from "../../service/findVisibleMealType";
import { MealMutationOutput, toMealContentsOutput } from "../../mapper/MealOutputMapper";
import { MealInput } from "./MealInput";

export default class CreateMealUseCase {
  constructor(
    readonly mealRepository: MealRepository,
    readonly itemReader: ItemReader,
    readonly mealTypeReader: MealTypeReader,
    readonly recipeReader: RecipeReader,
    readonly clock: Clock,
  ) {}

  async execute(
    userId: number,
    { mealTypeId, description, date, ...contentsInput }: MealInput,
  ): Promise<MealMutationOutput> {
    const contents = await buildMealContents(
      this.itemReader,
      this.recipeReader,
      userId,
      contentsInput,
    );
    const mealType = await findVisibleMealType(this.mealTypeReader, userId, mealTypeId);
    const meal = Meal.create(
      { userId, mealType, description, date, ...contents },
      this.clock.now(),
    );
    const { mealId } = await this.mealRepository.saveMeal(meal);

    return {
      message: "Meal created!",
      mealId,
      ...toMealContentsOutput(meal),
    };
  }
}
