import { readDatabaseConfig } from "../../src/infra/database/DatabaseConfig";
import { PgPromiseAdapter } from "../../src/infra/database/DatabaseConnection";
import ItemRepositoryDatabase from "../../src/infra/repositoryDatabase/item/ItemRepositoryDatabase";
import RecipeRepositoryDatabase from "../../src/infra/repositoryDatabase/recipe/RecipeRepositoryDatabase";
import { describeRecipeRepositoryContract } from "../contract/recipeRepositoryContract";
import { deleteTestUsers, insertTestUser } from "./testUsers";

describe("RecipeRepositoryDatabase", () => {
  describeRecipeRepositoryContract(async () => {
    const connection = new PgPromiseAdapter(readDatabaseConfig());
    const userIds: number[] = [];
    return {
      repository: new RecipeRepositoryDatabase(connection),
      itemRepository: new ItemRepositoryDatabase(connection),
      async createUser() {
        const userId = await insertTestUser(connection);
        userIds.push(userId);
        return userId;
      },
      async dispose(createdItemIds) {
        await deleteTestUsers(connection, userIds);
        await connection.query(`delete from items where id = any($1)`, [createdItemIds]);
        await connection.close();
      },
    };
  });
});
