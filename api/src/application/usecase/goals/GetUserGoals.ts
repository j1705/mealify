import UserGoals from "../../../domain/entity/UserGoals";
import { toUserGoalsOutput, UserGoalsOutput } from "../../mapper/UserGoalsOutputMapper";
import UserGoalsRepository from "../../repository/UserGoalsRepository";

export default class GetUserGoalsUseCase {
  constructor(readonly userGoalsRepository: UserGoalsRepository) {}

  async execute(userId: number): Promise<UserGoalsOutput> {
    const goals = await this.userGoalsRepository.getByUserId(userId);
    return toUserGoalsOutput(goals ?? UserGoals.empty(userId));
  }
}
