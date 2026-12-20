import UserGoals from "../../domain/entity/UserGoals";

export default interface UserGoalsRepository {
  getByUserId(userId: number): Promise<UserGoals | null>;
  save(goals: UserGoals): Promise<void>;
}
