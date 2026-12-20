import { ValidationError } from "../../../src/domain/error/DomainError";
import DailyGoal, {
  CALORIES_GOAL,
  GRAMS_GOAL_MAX,
  PROTEIN_GOAL,
} from "../../../src/domain/vo/DailyGoal";

describe("DailyGoal", () => {
  test("Should keep a positive goal", () => {
    expect(new DailyGoal(2000, CALORIES_GOAL).getValue()).toBe(2000);
    expect(new DailyGoal(97.5, PROTEIN_GOAL).getValue()).toBe(97.5);
  });

  test.each([null, undefined])("Should mean no goal when the value is %p", (value) => {
    expect(new DailyGoal(value, CALORIES_GOAL).getValue()).toBeNull();
  });

  test("Should accept the highest goal of its kind", () => {
    expect(new DailyGoal(CALORIES_GOAL.max, CALORIES_GOAL).getValue()).toBe(CALORIES_GOAL.max);
    expect(new DailyGoal(GRAMS_GOAL_MAX, PROTEIN_GOAL).getValue()).toBe(GRAMS_GOAL_MAX);
  });

  test.each([0, -1, "2000", NaN, Infinity, {}])("Should refuse %p", (value) => {
    expect(() => new DailyGoal(value, CALORIES_GOAL)).toThrow(
      new ValidationError("Invalid calories goal"),
    );
  });

  test("Should refuse a goal above the highest of its kind", () => {
    expect(() => new DailyGoal(CALORIES_GOAL.max + 1, CALORIES_GOAL)).toThrow(
      new ValidationError("Invalid calories goal"),
    );
    expect(() => new DailyGoal(GRAMS_GOAL_MAX + 1, PROTEIN_GOAL)).toThrow(
      new ValidationError("Invalid protein goal"),
    );
  });
});
