import { describe, expect, test } from "vitest";
import {
  goalProgress,
  goalsMismatch,
  macroGoalsCalories,
  validateGoal,
} from "../../src/utils/goals";

const NO_GOALS = { calories: null, protein: null, carbohydrate: null, fat: null };

describe("goalProgress", () => {
  test("tells how much of the goal was reached", () => {
    expect(goalProgress(742, 2000)).toEqual({ percent: 37, isOver: false, excess: 0 });
  });

  test("reaches the goal exactly", () => {
    expect(goalProgress(130, 130)).toEqual({ percent: 100, isOver: false, excess: 0 });
  });

  test("tells how far past the goal it went", () => {
    expect(goalProgress(2158, 2000)).toEqual({ percent: 108, isOver: true, excess: 158 });
  });
});

describe("macroGoalsCalories", () => {
  test("sums the calories of the macronutrient goals, 4/4/9 kcal per gram", () => {
    expect(macroGoalsCalories({ ...NO_GOALS, protein: 130, carbohydrate: 250, fat: 65 })).toBe(
      2105,
    );
  });

  test("has nothing to sum while a macronutrient goal is missing", () => {
    expect(macroGoalsCalories({ ...NO_GOALS, protein: 130, carbohydrate: 250 })).toBeNull();
  });
});

describe("goalsMismatch", () => {
  const macros = { protein: 130, carbohydrate: 250, fat: 65 };

  test.each([2000, 2300, 1914])("accepts %i kcal, within 10%% of 2105 kcal", (calories) => {
    expect(goalsMismatch({ calories, ...macros })).toBe(false);
  });

  test.each([1900, 2400])("flags %i kcal, beyond 10%% of 2105 kcal", (calories) => {
    expect(goalsMismatch({ calories, ...macros })).toBe(true);
  });

  test("flags nothing while a goal is missing", () => {
    expect(goalsMismatch({ ...macros, calories: null })).toBe(false);
    expect(goalsMismatch({ ...NO_GOALS, calories: 1000, protein: 10 })).toBe(false);
  });
});

describe("validateGoal", () => {
  test.each(["", "2000", "97,5", "20000"])("accepts the calories goal %p", (text) => {
    expect(validateGoal(text, "calories")).toBeUndefined();
  });

  test.each(["0", "0,0"])("refuses a goal of %p", (text) => {
    expect(validateGoal(text, "protein")).toBe("A meta deve ser maior que 0.");
  });

  test("refuses a calories goal above 20000", () => {
    expect(validateGoal("20001", "calories")).toBe("A meta deve ser de no máximo 20000 kcal.");
  });

  test("refuses a grams goal above 2000", () => {
    expect(validateGoal("2000,5", "fat")).toBe("A meta deve ser de no máximo 2000 g.");
  });

  test("refuses an unfinished number", () => {
    expect(validateGoal("12,", "carbohydrate")).toBe("Informe um número válido.");
  });
});
