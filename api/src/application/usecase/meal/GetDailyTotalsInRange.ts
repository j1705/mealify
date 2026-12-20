import { DailyTotalsOutput, toDailyTotalsOutput } from "../../mapper/DailyTotalsOutputMapper";
import MealRepository from "../../repository/MealRepository";

export default class GetDailyTotalsInRangeUseCase {
  constructor(readonly mealRepository: MealRepository) {}

  async execute(userId: number, from: string, to: string): Promise<DailyTotalsOutput[]> {
    const days = await this.mealRepository.getDailyTotalsInRange(userId, from, to);
    return days.map(({ date, ...totals }) => toDailyTotalsOutput(date, totals));
  }
}
