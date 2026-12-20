import UserGoalsRepository from "../../src/application/repository/UserGoalsRepository";
import UserGoals from "../../src/domain/entity/UserGoals";

export default class UserGoalsRepositoryMemory implements UserGoalsRepository {
  private goalsByUserId = new Map<number, UserGoals>();

  async getByUserId(userId: number): Promise<UserGoals | null> {
    return this.goalsByUserId.get(userId) ?? null;
  }

  async save(goals: UserGoals): Promise<void> {
    this.goalsByUserId.set(goals.getUserId(), goals);
  }
}
