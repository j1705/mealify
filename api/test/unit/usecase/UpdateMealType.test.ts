import UpdateMealTypeUseCase from "../../../src/application/usecase/mealType/UpdateMealType";
import {
  MealTypeAlreadyRegisteredError,
  MealTypeNotFoundError,
  ValidationError,
} from "../../../src/domain/error/DomainError";
import MealTypeRepositoryMemory from "../../doubles/MealTypeRepositoryMemory";
import { LUNCH_MEAL_TYPE_ID } from "../../doubles/systemMealTypes";

const USER_ID = 1;
const OTHER_USER_ID = 2;
const UNKNOWN_MEAL_TYPE_ID = 999;

describe("UpdateMealTypeUseCase", () => {
  let mealTypeRepository: MealTypeRepositoryMemory;
  let updateMealType: UpdateMealTypeUseCase;

  beforeEach(() => {
    mealTypeRepository = new MealTypeRepositoryMemory();
    updateMealType = new UpdateMealTypeUseCase(mealTypeRepository);
  });

  test("Should rename a meal type of the user and answer it", async () => {
    const mealType = mealTypeRepository.addUserMealType(USER_ID, "Pré-treino");

    const output = await updateMealType.execute(USER_ID, mealType.getId()!, {
      name: " Pós-treino ",
    });

    expect(output).toEqual({
      id: mealType.getId(),
      name: "Pós-treino",
      system: false,
      position: null,
    });
    expect(
      (await mealTypeRepository.getVisibleMealType(USER_ID, mealType.getId()!))?.getName(),
    ).toBe("Pós-treino");
  });

  test.each([
    ["a system meal type", () => LUNCH_MEAL_TYPE_ID],
    [
      "a meal type of another user",
      (repository: MealTypeRepositoryMemory) =>
        repository.addUserMealType(OTHER_USER_ID, "Madrugada").getId()!,
    ],
    ["an unknown meal type", () => UNKNOWN_MEAL_TYPE_ID],
  ])("Should not find %s to rename", async (_case, mealTypeIdIn) => {
    await expect(
      updateMealType.execute(USER_ID, mealTypeIdIn(mealTypeRepository), { name: "Outro nome" }),
    ).rejects.toThrow(MealTypeNotFoundError);
  });

  test("Should refuse a name already visible to the user", async () => {
    const mealType = mealTypeRepository.addUserMealType(USER_ID, "Pré-treino");

    await expect(
      updateMealType.execute(USER_ID, mealType.getId()!, { name: "jantar" }),
    ).rejects.toThrow(MealTypeAlreadyRegisteredError);
  });

  test("Should refuse an invalid name", async () => {
    const mealType = mealTypeRepository.addUserMealType(USER_ID, "Pré-treino");

    await expect(updateMealType.execute(USER_ID, mealType.getId()!, { name: "A" })).rejects.toThrow(
      ValidationError,
    );
  });
});
