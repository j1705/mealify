import MealType from "../../../domain/entity/MealType";
import { MealTypeOutput, toMealTypeOutput } from "../../mapper/MealTypeOutputMapper";
import MealTypeRepository from "../../repository/MealTypeRepository";

export type MealTypeInput = { name: string };

export default class CreateMealTypeUseCase {
  constructor(readonly mealTypeRepository: MealTypeRepository) {}

  async execute(userId: number, { name }: MealTypeInput): Promise<MealTypeOutput> {
    const mealType = MealType.create(userId, name);
    const { mealTypeId } = await this.mealTypeRepository.saveMealType(mealType);
    return { ...toMealTypeOutput(mealType), id: mealTypeId };
  }
}
