import { MealTypeInUseError } from "../../../domain/error/DomainError";
import MealTypeRepository from "../../repository/MealTypeRepository";
import findOwnMealType from "../../service/findOwnMealType";

export type DeleteMealTypeOutput = { message: string };

export default class DeleteMealTypeUseCase {
  constructor(readonly mealTypeRepository: MealTypeRepository) {}

  async execute(userId: number, mealTypeId: number): Promise<DeleteMealTypeOutput> {
    await findOwnMealType(this.mealTypeRepository, userId, mealTypeId);
    if (await this.mealTypeRepository.isMealTypeInUse(mealTypeId)) throw new MealTypeInUseError();
    await this.mealTypeRepository.deleteMealType(userId, mealTypeId);
    return { message: "Meal type deleted!" };
  }
}
