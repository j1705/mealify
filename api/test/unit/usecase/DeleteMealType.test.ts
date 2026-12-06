import DeleteMealTypeUseCase from "../../../src/application/usecase/mealType/DeleteMealType";
import { MealTypeInUseError, MealTypeNotFoundError } from "../../../src/domain/error/DomainError";
import MealTypeRepositoryMemory from "../../doubles/MealTypeRepositoryMemory";
import { LUNCH_MEAL_TYPE_ID } from "../../doubles/systemMealTypes";

const USER_ID = 1;
const OTHER_USER_ID = 2;
const UNKNOWN_MEAL_TYPE_ID = 999;

describe("DeleteMealTypeUseCase", () => {
  let mealTypeRepository: MealTypeRepositoryMemory;
  let deleteMealType: DeleteMealTypeUseCase;

  beforeEach(() => {
    mealTypeRepository = new MealTypeRepositoryMemory();
    deleteMealType = new DeleteMealTypeUseCase(mealTypeRepository);
  });

  test("Should delete a meal type of the user", async () => {
    const mealType = mealTypeRepository.addUserMealType(USER_ID, "Pré-treino");

    const output = await deleteMealType.execute(USER_ID, mealType.getId()!);

    expect(output).toEqual({ message: "Meal type deleted!" });
    expect(await mealTypeRepository.getVisibleMealType(USER_ID, mealType.getId()!)).toBeNull();
  });

  test.each([
    ["a system meal type", () => LUNCH_MEAL_TYPE_ID],
    [
      "a meal type of another user",
      (repository: MealTypeRepositoryMemory) =>
        repository.addUserMealType(OTHER_USER_ID, "Madrugada").getId()!,
    ],
    ["an unknown meal type", () => UNKNOWN_MEAL_TYPE_ID],
  ])("Should not find %s to delete", async (_case, mealTypeIdIn) => {
    await expect(deleteMealType.execute(USER_ID, mealTypeIdIn(mealTypeRepository))).rejects.toThrow(
      MealTypeNotFoundError,
    );
  });

  test("Should refuse to delete a meal type used in a meal, keeping it", async () => {
    const mealType = mealTypeRepository.addUserMealType(USER_ID, "Pré-treino");
    mealTypeRepository.markAsUsedInMeal(mealType.getId()!);

    await expect(deleteMealType.execute(USER_ID, mealType.getId()!)).rejects.toThrow(
      MealTypeInUseError,
    );
    expect(await mealTypeRepository.getVisibleMealType(USER_ID, mealType.getId()!)).not.toBeNull();
  });
});
