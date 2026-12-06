import { MealTypeOutput, toMealTypeOutput } from "../../mapper/MealTypeOutputMapper";
import MealTypeRepository from "../../repository/MealTypeRepository";
import findOwnMealType from "../../service/findOwnMealType";
import { MealTypeInput } from "./CreateMealType";

export default class UpdateMealTypeUseCase {
  constructor(readonly mealTypeRepository: MealTypeRepository) {}

  async execute(
    userId: number,
    mealTypeId: number,
    { name }: MealTypeInput,
  ): Promise<MealTypeOutput> {
    const mealType = await findOwnMealType(this.mealTypeRepository, userId, mealTypeId);
    const renamed = mealType.rename(name);
    await this.mealTypeRepository.updateMealType(renamed);
    return toMealTypeOutput(renamed);
  }
}
