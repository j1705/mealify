import GetUserGoalsUseCase from "../../../../src/application/usecase/goals/GetUserGoals";
import UpdateUserGoalsUseCase from "../../../../src/application/usecase/goals/UpdateUserGoals";
import { ValidationError } from "../../../../src/domain/error/DomainError";
import UserGoalsRepositoryMemory from "../../../doubles/UserGoalsRepositoryMemory";

const USER_ID = 1;
const OTHER_USER_ID = 2;
const NO_GOALS = { calories: null, protein: null, carbohydrate: null, fat: null, fiber: null };

describe("User goals use cases", () => {
  let repository: UserGoalsRepositoryMemory;
  let getGoals: GetUserGoalsUseCase;
  let updateGoals: UpdateUserGoalsUseCase;

  beforeEach(() => {
    repository = new UserGoalsRepositoryMemory();
    getGoals = new GetUserGoalsUseCase(repository);
    updateGoals = new UpdateUserGoalsUseCase(repository);
  });

  test("Should answer no goals for a user who never set them", async () => {
    expect(await getGoals.execute(USER_ID)).toEqual(NO_GOALS);
  });

  test("Should save the goals of the user and answer them", async () => {
    const goals = { calories: 2000, protein: 130, carbohydrate: 250, fat: 65, fiber: 30 };

    expect(await updateGoals.execute(USER_ID, goals)).toEqual(goals);
    expect(await getGoals.execute(USER_ID)).toEqual(goals);
    expect(await getGoals.execute(OTHER_USER_ID)).toEqual(NO_GOALS);
  });

  test("Should take a missing goal as no goal", async () => {
    expect(await updateGoals.execute(USER_ID, { calories: 1800 })).toEqual({
      ...NO_GOALS,
      calories: 1800,
    });
  });

  test("Should refuse an invalid goal and keep the ones the user had", async () => {
    await updateGoals.execute(USER_ID, { calories: 2000 });

    await expect(updateGoals.execute(USER_ID, { calories: 1800, fat: -1 })).rejects.toThrow(
      new ValidationError("Invalid fat goal"),
    );
    expect(await getGoals.execute(USER_ID)).toEqual({ ...NO_GOALS, calories: 2000 });
  });
});
