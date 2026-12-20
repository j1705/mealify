import { readDatabaseConfig } from "../../src/infra/database/DatabaseConfig";
import { PgPromiseAdapter } from "../../src/infra/database/DatabaseConnection";
import UserGoalsRepositoryDatabase from "../../src/infra/repositoryDatabase/userGoals/UserGoalsRepositoryDatabase";
import { describeUserGoalsRepositoryContract } from "../contract/userGoalsRepositoryContract";
import { deleteTestUsers, insertTestUser } from "./testUsers";

describe("UserGoalsRepositoryDatabase", () => {
  describeUserGoalsRepositoryContract(async () => {
    const connection = new PgPromiseAdapter(readDatabaseConfig());
    const userIds: number[] = [];
    return {
      repository: new UserGoalsRepositoryDatabase(connection),
      async createUser() {
        const userId = await insertTestUser(connection);
        userIds.push(userId);
        return userId;
      },
      async dispose() {
        await deleteTestUsers(connection, userIds);
        await connection.close();
      },
    };
  });
});
