import CreateMealTypeUseCase from "../../../src/application/usecase/mealType/CreateMealType";
import {
  MealTypeAlreadyRegisteredError,
  ValidationError,
} from "../../../src/domain/error/DomainError";
import MealTypeRepositoryMemory from "../../doubles/MealTypeRepositoryMemory";

const USER_ID = 1;
const OTHER_USER_ID = 2;

describe("CreateMealTypeUseCase", () => {
  let mealTypeRepository: MealTypeRepositoryMemory;
  let createMealType: CreateMealTypeUseCase;

  beforeEach(() => {
    mealTypeRepository = new MealTypeRepositoryMemory();
    createMealType = new CreateMealTypeUseCase(mealTypeRepository);
  });

  test("Should create a meal type of the user and answer it", async () => {
    const output = await createMealType.execute(USER_ID, { name: "  Pré-treino " });

    expect(output).toEqual({
      id: expect.any(Number),
      name: "Pré-treino",
      system: false,
      position: null,
    });
    expect((await mealTypeRepository.getVisibleMealType(USER_ID, output.id))?.getName()).toBe(
      "Pré-treino",
    );
    expect(await mealTypeRepository.getVisibleMealType(OTHER_USER_ID, output.id)).toBeNull();
  });

  test("Should refuse a name already visible to the user", async () => {
    await expect(createMealType.execute(USER_ID, { name: "jantar" })).rejects.toThrow(
      MealTypeAlreadyRegisteredError,
    );
  });

  test("Should refuse an invalid name", async () => {
    await expect(createMealType.execute(USER_ID, { name: "A" })).rejects.toThrow(ValidationError);
  });
});
