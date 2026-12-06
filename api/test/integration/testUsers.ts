import DatabaseConnection from "../../src/infra/database/DatabaseConnection";

export async function insertTestUser(connection: DatabaseConnection): Promise<number> {
  const email = `test-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`;
  const [user] = await connection.query<{ id: number }>(
    `insert into users (name, email, password_hash) values ('Test User', $1, 'not-a-real-hash') returning id`,
    [email],
  );
  return user!.id;
}

export async function deleteTestUsers(connection: DatabaseConnection, userIds: number[]) {
  await connection.query(`delete from users where id = any($1)`, [userIds]);
}

export async function insertTestUserMealType(
  connection: DatabaseConnection,
  userId: number,
  name: string,
): Promise<number> {
  const [mealType] = await connection.query<{ id: number }>(
    `insert into meal_types (user_id, name) values ($1, $2) returning id`,
    [userId, name],
  );
  return mealType!.id;
}
