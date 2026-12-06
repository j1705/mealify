import MealType from "../../src/domain/entity/MealType";
import { readDatabaseConfig } from "../../src/infra/database/DatabaseConfig";
import { PgPromiseAdapter } from "../../src/infra/database/DatabaseConnection";
import MealTypeRepositoryDatabase from "../../src/infra/repositoryDatabase/mealType/MealTypeRepositoryDatabase";
import { describeMealTypeRepositoryContract } from "../contract/mealTypeRepositoryContract";
import { deleteTestUsers, insertTestUser, insertTestUserMealType } from "./testUsers";

describe("MealTypeRepositoryDatabase", () => {
  describeMealTypeRepositoryContract(async () => {
    const connection = new PgPromiseAdapter(readDatabaseConfig());
    const userIds: number[] = [];
    return {
      repository: new MealTypeRepositoryDatabase(connection),
      async createUser() {
        const userId = await insertTestUser(connection);
        userIds.push(userId);
        return userId;
      },
      async createUserMealType(userId, name) {
        const mealTypeId = await insertTestUserMealType(connection, userId, name);
        return new MealType({ id: mealTypeId, userId, name, position: null });
      },
      async markAsUsedInMeal(mealTypeId, userId) {
        await connection.query(
          `insert into meals (user_id, meal_type_id, date, calories, protein, carbohydrate, fat)
           values ($1, $2, current_date, 0, 0, 0, 0)`,
          [userId, mealTypeId],
        );
      },
      async dispose() {
        await deleteTestUsers(connection, userIds);
        await connection.close();
      },
    };
  });
});
