import UserGoals from "../../../src/domain/entity/UserGoals";
import { ValidationError } from "../../../src/domain/error/DomainError";

describe("UserGoals", () => {
  test("Should keep the daily goals of a user", () => {
    const goals = new UserGoals(7, {
      calories: 2000,
      protein: 130,
      carbohydrate: 250,
      fat: 65,
      fiber: 30,
    });

    expect(goals.getUserId()).toBe(7);
    expect(goals.getGoals()).toEqual({
      calories: 2000,
      protein: 130,
      carbohydrate: 250,
      fat: 65,
      fiber: 30,
    });
  });

  test("Should let any goal be missing", () => {
    const goals = new UserGoals(7, {
      calories: 2000,
      protein: null,
      carbohydrate: null,
      fat: 65,
      fiber: 30,
    });

    expect(goals.getGoals()).toEqual({
      calories: 2000,
      protein: null,
      carbohydrate: null,
      fat: 65,
      fiber: 30,
    });
  });

  test("Should start without any goal", () => {
    expect(UserGoals.empty(7).getGoals()).toEqual({
      calories: null,
      protein: null,
      carbohydrate: null,
      fat: null,
      fiber: null,
    });
  });

  test.each([
    [{ calories: 0 }, "Invalid calories goal"],
    [{ protein: -5 }, "Invalid protein goal"],
    [{ carbohydrate: "250" }, "Invalid carbohydrate goal"],
    [{ fat: 2001 }, "Invalid fat goal"],
    [{ fiber: 0 }, "Invalid fiber goal"],
  ])("Should refuse an invalid goal: %p", (goal, message) => {
    const valid = { calories: null, protein: null, carbohydrate: null, fat: null, fiber: null };

    expect(() => new UserGoals(7, { ...valid, ...goal } as never)).toThrow(
      new ValidationError(message),
    );
  });
});
