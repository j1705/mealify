import { MealTypeOutput, toMealTypeOutput } from "../../mapper/MealTypeOutputMapper";
import MealTypeRepository from "../../repository/MealTypeRepository";

export default class GetMealTypesUseCase {
  constructor(readonly mealTypeRepository: MealTypeRepository) {}

  async execute(userId: number): Promise<MealTypeOutput[]> {
    const mealTypes = await this.mealTypeRepository.getVisibleMealTypes(userId);
    return mealTypes.map(toMealTypeOutput);
  }
}
