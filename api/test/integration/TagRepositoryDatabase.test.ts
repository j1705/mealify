import Tag from "../../src/domain/entity/Tag";
import { readDatabaseConfig } from "../../src/infra/database/DatabaseConfig";
import { PgPromiseAdapter } from "../../src/infra/database/DatabaseConnection";
import TagRepositoryDatabase from "../../src/infra/repositoryDatabase/tag/TagRepositoryDatabase";
import { describeTagRepositoryContract } from "../contract/tagRepositoryContract";
import { deleteTestUsers, insertTestUser, insertTestUserTag } from "./testUsers";

describe("TagRepositoryDatabase", () => {
  describeTagRepositoryContract(async () => {
    const connection = new PgPromiseAdapter(readDatabaseConfig());
    const userIds: number[] = [];
    return {
      repository: new TagRepositoryDatabase(connection),
      async createUser() {
        const userId = await insertTestUser(connection);
        userIds.push(userId);
        return userId;
      },
      async createUserTag(userId, name) {
        const tagId = await insertTestUserTag(connection, userId, name);
        return new Tag({ id: tagId, userId, name, position: null });
      },
      async markAsUsedInMeal(tagId, userId) {
        await connection.query(
          `insert into meals (user_id, tag_id, date, calories, protein, carbohydrate, fat)
           values ($1, $2, current_date, 0, 0, 0, 0)`,
          [userId, tagId],
        );
      },
      async dispose() {
        await deleteTestUsers(connection, userIds);
        await connection.close();
      },
    };
  });
});
