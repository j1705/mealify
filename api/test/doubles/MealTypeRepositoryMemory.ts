import MealTypeRepository from "../../src/application/repository/MealTypeRepository";
import MealType from "../../src/domain/entity/MealType";
import {
  MealTypeAlreadyRegisteredError,
  MealTypeInUseError,
} from "../../src/domain/error/DomainError";
import { SYSTEM_MEAL_TYPE_NAMES } from "./systemMealTypes";

export default class MealTypeRepositoryMemory implements MealTypeRepository {
  private mealTypes: MealType[] = SYSTEM_MEAL_TYPE_NAMES.map(
    (name, index) => new MealType({ id: index + 1, userId: null, name, position: index + 1 }),
  );
  private nextId = this.mealTypes.length + 1;
  private mealTypeIdsUsedInMeals = new Set<number>();

  addUserMealType(userId: number, name: string): MealType {
    const mealType = new MealType({ id: this.nextId++, userId, name, position: null });
    this.mealTypes.push(mealType);
    return mealType;
  }

  systemMealTypeNamed(name: (typeof SYSTEM_MEAL_TYPE_NAMES)[number]): MealType {
    return this.mealTypes.find((mealType) => mealType.isSystem() && mealType.getName() === name)!;
  }

  markAsUsedInMeal(mealTypeId: number) {
    this.mealTypeIdsUsedInMeals.add(mealTypeId);
  }

  async saveMealType(mealType: MealType): Promise<{ mealTypeId: number }> {
    this.refuseNameTakenByAnotherMealType(mealType);
    return { mealTypeId: this.addUserMealType(mealType.getUserId()!, mealType.getName()).getId()! };
  }

  async updateMealType(mealType: MealType): Promise<{ mealTypeId: number }> {
    this.refuseNameTakenByAnotherMealType(mealType);
    this.mealTypes = this.mealTypes.map((existing) =>
      existing.getId() === mealType.getId() ? mealType : existing,
    );
    return { mealTypeId: mealType.getId()! };
  }

  async deleteMealType(userId: number, mealTypeId: number): Promise<void> {
    if (await this.isMealTypeInUse(mealTypeId)) throw new MealTypeInUseError();
    this.mealTypes = this.mealTypes.filter(
      (mealType) => mealType.getId() !== mealTypeId || mealType.getUserId() !== userId,
    );
  }

  async isMealTypeInUse(mealTypeId: number): Promise<boolean> {
    return this.mealTypeIdsUsedInMeals.has(mealTypeId);
  }

  async getVisibleMealTypes(userId: number): Promise<MealType[]> {
    return this.mealTypes.filter((mealType) => mealType.isVisibleTo(userId)).sort(byDayThenName);
  }

  async getVisibleMealType(userId: number, mealTypeId: number): Promise<MealType | null> {
    return (
      this.mealTypes.find(
        (mealType) => mealType.getId() === mealTypeId && mealType.isVisibleTo(userId),
      ) ?? null
    );
  }

  private refuseNameTakenByAnotherMealType(mealType: MealType) {
    const userId = mealType.getUserId()!;
    const sameName = foldCaseAndAccents(mealType.getName());
    const taken = this.mealTypes.some(
      (existing) =>
        existing.getId() !== mealType.getId() &&
        existing.isVisibleTo(userId) &&
        foldCaseAndAccents(existing.getName()) === sameName,
    );
    if (taken) throw new MealTypeAlreadyRegisteredError();
  }
}

function byDayThenName(a: MealType, b: MealType): number {
  const position = (mealType: MealType) => mealType.getPosition() ?? Number.POSITIVE_INFINITY;
  return (
    position(a) - position(b) ||
    a.getName().localeCompare(b.getName(), "pt-BR", { sensitivity: "base" }) ||
    a.getId()! - b.getId()!
  );
}

function foldCaseAndAccents(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}
