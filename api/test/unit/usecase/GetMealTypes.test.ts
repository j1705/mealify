import GetMealTypesUseCase from "../../../src/application/usecase/mealType/GetMealTypes";
import MealTypeRepositoryMemory from "../../doubles/MealTypeRepositoryMemory";
import { SYSTEM_MEAL_TYPE_NAMES } from "../../doubles/systemMealTypes";

const USER_ID = 1;
const OTHER_USER_ID = 2;

describe("GetMealTypesUseCase", () => {
  test("Should list the system meal types followed by the user's own meal types", async () => {
    const mealTypeRepository = new MealTypeRepositoryMemory();
    const preWorkout = mealTypeRepository.addUserMealType(USER_ID, "Pré-treino");
    mealTypeRepository.addUserMealType(OTHER_USER_ID, "Madrugada");

    const output = await new GetMealTypesUseCase(mealTypeRepository).execute(USER_ID);

    expect(output.map((mealType) => mealType.name)).toEqual([
      ...SYSTEM_MEAL_TYPE_NAMES,
      "Pré-treino",
    ]);
    expect(output[0]).toEqual({ id: 1, name: "Café da manhã", system: true, position: 1 });
    expect(output.at(-1)).toEqual({
      id: preWorkout.getId(),
      name: "Pré-treino",
      system: false,
      position: null,
    });
  });
});
