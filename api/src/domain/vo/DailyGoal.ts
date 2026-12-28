import { ValidationError } from "../error/DomainError";

export type GoalKind = { name: string; max: number };

export const CALORIES_GOAL_MAX = 20000;
export const GRAMS_GOAL_MAX = 2000;

export const CALORIES_GOAL: GoalKind = { name: "calories", max: CALORIES_GOAL_MAX };
export const PROTEIN_GOAL: GoalKind = { name: "protein", max: GRAMS_GOAL_MAX };
export const CARBOHYDRATE_GOAL: GoalKind = { name: "carbohydrate", max: GRAMS_GOAL_MAX };
export const FAT_GOAL: GoalKind = { name: "fat", max: GRAMS_GOAL_MAX };
export const FIBER_GOAL: GoalKind = { name: "fiber", max: GRAMS_GOAL_MAX };

export default class DailyGoal {
  private value: number | null;

  constructor(goal: unknown, { name, max }: GoalKind) {
    if (goal === null || goal === undefined) {
      this.value = null;
      return;
    }
    if (!isGoalWithin(goal, max)) throw new ValidationError(`Invalid ${name} goal`);
    this.value = goal;
  }

  getValue() {
    return this.value;
  }
}

function isGoalWithin(goal: unknown, max: number): goal is number {
  return typeof goal === "number" && Number.isFinite(goal) && goal > 0 && goal <= max;
}
