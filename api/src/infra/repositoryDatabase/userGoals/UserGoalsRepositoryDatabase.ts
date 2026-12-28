import UserGoalsRepository from "../../../application/repository/UserGoalsRepository";
import UserGoals from "../../../domain/entity/UserGoals";
import DatabaseConnection from "../../database/DatabaseConnection";
import toNumberOrNull from "../../database/toNumberOrNull";

type UserGoalsRow = {
  user_id: number;
  calories: string | null;
  protein: string | null;
  carbohydrate: string | null;
  fat: string | null;
  fiber: string | null;
};

export default class UserGoalsRepositoryDatabase implements UserGoalsRepository {
  constructor(readonly connection: DatabaseConnection) {}

  async getByUserId(userId: number): Promise<UserGoals | null> {
    const [row] = await this.connection.query<UserGoalsRow>(
      `select user_id, calories, protein, carbohydrate, fat, fiber from user_goals where user_id = $1`,
      [userId],
    );
    return row ? toUserGoals(row) : null;
  }

  async save(goals: UserGoals): Promise<void> {
    const { calories, protein, carbohydrate, fat, fiber } = goals.getGoals();
    await this.connection.query(
      `insert into user_goals (user_id, calories, protein, carbohydrate, fat, fiber)
       values ($1, $2, $3, $4, $5, $6)
       on conflict (user_id) do update
         set calories = excluded.calories,
             protein = excluded.protein,
             carbohydrate = excluded.carbohydrate,
             fat = excluded.fat,
             fiber = excluded.fiber,
             updated_at = now()`,
      [goals.getUserId(), calories, protein, carbohydrate, fat, fiber],
    );
  }
}

function toUserGoals(row: UserGoalsRow): UserGoals {
  return new UserGoals(row.user_id, {
    calories: toNumberOrNull(row.calories),
    protein: toNumberOrNull(row.protein),
    carbohydrate: toNumberOrNull(row.carbohydrate),
    fat: toNumberOrNull(row.fat),
    fiber: toNumberOrNull(row.fiber),
  });
}
