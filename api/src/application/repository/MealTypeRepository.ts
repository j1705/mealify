import MealType from "../../domain/entity/MealType";

export interface MealTypeReader {
  getVisibleMealType(userId: number, mealTypeId: number): Promise<MealType | null>;
}

export default interface MealTypeRepository extends MealTypeReader {
  getVisibleMealTypes(userId: number): Promise<MealType[]>;
  saveMealType(mealType: MealType): Promise<{ mealTypeId: number }>;
  updateMealType(mealType: MealType): Promise<{ mealTypeId: number }>;
  deleteMealType(userId: number, mealTypeId: number): Promise<void>;
  isMealTypeInUse(mealTypeId: number): Promise<boolean>;
}
