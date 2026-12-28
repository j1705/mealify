import DailyGoal, {
  CALORIES_GOAL,
  CARBOHYDRATE_GOAL,
  FAT_GOAL,
  FIBER_GOAL,
  PROTEIN_GOAL,
} from "../vo/DailyGoal";

export type Goals = {
  calories: number | null;
  protein: number | null;
  carbohydrate: number | null;
  fat: number | null;
  fiber: number | null;
};

const NO_GOALS: Goals = {
  calories: null,
  protein: null,
  carbohydrate: null,
  fat: null,
  fiber: null,
};

export default class UserGoals {
  private userId: number;
  private calories: DailyGoal;
  private protein: DailyGoal;
  private carbohydrate: DailyGoal;
  private fat: DailyGoal;
  private fiber: DailyGoal;

  constructor(userId: number, { calories, protein, carbohydrate, fat, fiber }: Goals) {
    this.userId = userId;
    this.calories = new DailyGoal(calories, CALORIES_GOAL);
    this.protein = new DailyGoal(protein, PROTEIN_GOAL);
    this.carbohydrate = new DailyGoal(carbohydrate, CARBOHYDRATE_GOAL);
    this.fat = new DailyGoal(fat, FAT_GOAL);
    this.fiber = new DailyGoal(fiber, FIBER_GOAL);
  }

  static empty(userId: number) {
    return new UserGoals(userId, NO_GOALS);
  }

  getUserId() {
    return this.userId;
  }

  getGoals(): Goals {
    return {
      calories: this.calories.getValue(),
      protein: this.protein.getValue(),
      carbohydrate: this.carbohydrate.getValue(),
      fat: this.fat.getValue(),
      fiber: this.fiber.getValue(),
    };
  }
}
