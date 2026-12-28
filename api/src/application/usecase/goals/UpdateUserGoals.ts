import UserGoals, { Goals } from "../../../domain/entity/UserGoals";
import { toUserGoalsOutput, UserGoalsOutput } from "../../mapper/UserGoalsOutputMapper";
import UserGoalsRepository from "../../repository/UserGoalsRepository";

export type UserGoalsInput = Partial<Goals>;

export default class UpdateUserGoalsUseCase {
  constructor(readonly userGoalsRepository: UserGoalsRepository) {}

  async execute(
    userId: number,
    {
      calories = null,
      protein = null,
      carbohydrate = null,
      fat = null,
      fiber = null,
    }: UserGoalsInput,
  ): Promise<UserGoalsOutput> {
    const goals = new UserGoals(userId, { calories, protein, carbohydrate, fat, fiber });
    await this.userGoalsRepository.save(goals);
    return toUserGoalsOutput(goals);
  }
}
