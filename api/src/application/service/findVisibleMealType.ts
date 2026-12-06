import MealType from "../../domain/entity/MealType";
import { MealTypeNotFoundError } from "../../domain/error/DomainError";
import { MealTypeReader } from "../repository/MealTypeRepository";

export default async function findVisibleMealType(
  mealTypeReader: MealTypeReader,
  userId: number,
  mealTypeId: number,
): Promise<MealType> {
  const mealType = await mealTypeReader.getVisibleMealType(userId, mealTypeId);
  if (!mealType) throw new MealTypeNotFoundError();
  return mealType;
}
