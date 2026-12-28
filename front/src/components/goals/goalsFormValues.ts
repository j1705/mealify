import type { GoalKind, Goals } from "../../types/Goals";
import { formatDecimal, parseDecimal } from "../../utils/decimal";
import { validateGoal } from "../../utils/goals";
import type { FieldErrors } from "../../hooks/useFormValidation";

export const GOAL_KINDS: GoalKind[] = ["calories", "protein", "carbohydrate", "fat", "fiber"];

export type GoalsFormValues = Record<GoalKind, string>;

export function toGoalsFormValues(goals: Goals): GoalsFormValues {
  const textOf = (goal: number | null) => (goal === null ? "" : formatDecimal(goal));
  return {
    calories: textOf(goals.calories),
    protein: textOf(goals.protein),
    carbohydrate: textOf(goals.carbohydrate),
    fat: textOf(goals.fat),
    fiber: textOf(goals.fiber),
  };
}

export function toGoals(values: GoalsFormValues): Goals {
  return {
    calories: parseDecimal(values.calories),
    protein: parseDecimal(values.protein),
    carbohydrate: parseDecimal(values.carbohydrate),
    fat: parseDecimal(values.fat),
    fiber: parseDecimal(values.fiber),
  };
}

export function validateGoalsForm(values: GoalsFormValues): FieldErrors<GoalsFormValues> {
  const errors: FieldErrors<GoalsFormValues> = {};
  for (const kind of GOAL_KINDS) {
    const error = validateGoal(values[kind], kind);
    if (error) errors[kind] = error;
  }
  return errors;
}
