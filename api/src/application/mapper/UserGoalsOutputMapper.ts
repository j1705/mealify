import UserGoals, { Goals } from "../../domain/entity/UserGoals";

export type UserGoalsOutput = Goals;

export function toUserGoalsOutput(goals: UserGoals): UserGoalsOutput {
  return goals.getGoals();
}
