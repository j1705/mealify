import { MealNotFoundError } from "../../../domain/error/DomainError";
import { ItemReader } from "../../repository/ItemRepository";
import MealRepository from "../../repository/MealRepository";
import { MealTypeReader } from "../../repository/MealTypeRepository";
import { RecipeReader } from "../../repository/RecipeRepository";
import buildMealContents from "../../service/buildMealContents";
import findVisibleMealType from "../../service/findVisibleMealType";
import { MealMutationOutput, toMealContentsOutput } from "../../mapper/MealOutputMapper";
import { MealInput } from "./MealInput";

export default class UpdateMealUseCase {
  constructor(
    readonly mealRepository: MealRepository,
    readonly itemReader: ItemReader,
    readonly mealTypeReader: MealTypeReader,
    readonly recipeReader: RecipeReader,
  ) {}

  async execute(
    userId: number,
    mealId: number,
    { mealTypeId, description, date, ...contentsInput }: MealInput,
  ): Promise<MealMutationOutput> {
    const existingMeal = await this.mealRepository.getMealById(userId, mealId);
    if (!existingMeal) throw new MealNotFoundError();

    const contents = await buildMealContents(
      this.itemReader,
      this.recipeReader,
      userId,
      contentsInput,
    );
    const mealType = await findVisibleMealType(this.mealTypeReader, userId, mealTypeId);
    const meal = existingMeal.update({
      mealType,
      description,
      date,
      ...contents,
    });
    await this.mealRepository.updateMeal(meal);

    return {
      message: "Meal updated!",
      mealId,
      ...toMealContentsOutput(meal),
    };
  }
}
