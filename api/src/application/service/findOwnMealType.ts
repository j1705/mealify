import MealType from "../../domain/entity/MealType";
import { MealTypeNotFoundError } from "../../domain/error/DomainError";
import { MealTypeReader } from "../repository/MealTypeRepository";
import findVisibleMealType from "./findVisibleMealType";

export default async function findOwnMealType(
  mealTypeReader: MealTypeReader,
  userId: number,
  mealTypeId: number,
): Promise<MealType> {
  const mealType = await findVisibleMealType(mealTypeReader, userId, mealTypeId);
  if (mealType.isSystem()) throw new MealTypeNotFoundError();
  return mealType;
}
