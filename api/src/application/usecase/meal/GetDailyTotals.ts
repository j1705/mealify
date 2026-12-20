import { DailyTotalsOutput, toDailyTotalsOutput } from "../../mapper/DailyTotalsOutputMapper";
import MealRepository from "../../repository/MealRepository";

export default class GetDailyTotalsUseCase {
  constructor(readonly mealRepository: MealRepository) {}

  async execute(userId: number, date: string): Promise<DailyTotalsOutput> {
    return toDailyTotalsOutput(date, await this.mealRepository.getDailyTotals(userId, date));
  }
}
