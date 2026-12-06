import MealTypeRepository from "../../../application/repository/MealTypeRepository";
import MealType from "../../../domain/entity/MealType";
import {
  MealTypeAlreadyRegisteredError,
  MealTypeInUseError,
} from "../../../domain/error/DomainError";
import DatabaseConnection from "../../database/DatabaseConnection";
import { isForeignKeyViolation, isUniqueViolation } from "../../database/postgresErrors";

type MealTypeRow = {
  id: number;
  user_id: number | null;
  name: string;
  position: number | null;
};

const VISIBLE_MEAL_TYPES = `select id, user_id, name, position
                      from meal_types
                      where (user_id is null or user_id = $1)`;

const NAME_FREE_FOR_USER = `not exists (
  select 1 from meal_types
  where (user_id is null or user_id = $1)
    and lower(unaccent(name)) = lower(unaccent($2::text))
    and id is distinct from $3::integer
)`;

export default class MealTypeRepositoryDatabase implements MealTypeRepository {
  constructor(readonly connection: DatabaseConnection) {}

  async getVisibleMealTypes(userId: number): Promise<MealType[]> {
    const rows = await this.connection.query<MealTypeRow>(
      `${VISIBLE_MEAL_TYPES} order by position nulls last, lower(unaccent(name)), id`,
      [userId],
    );
    return rows.map(toMealType);
  }

  async saveMealType(mealType: MealType): Promise<{ mealTypeId: number }> {
    const rows = await this.connection
      .query<{ id: number }>(
        `insert into meal_types (user_id, name)
         select $1, $2::text
         where ${NAME_FREE_FOR_USER}
         returning id`,
        [mealType.getUserId(), mealType.getName(), null],
      )
      .catch(translateUniqueViolation);
    return { mealTypeId: requireWrittenRow(rows).id };
  }

  async updateMealType(mealType: MealType): Promise<{ mealTypeId: number }> {
    const rows = await this.connection
      .query<{ id: number }>(
        `update meal_types set name = $2::text
         where id = $3 and user_id = $1 and ${NAME_FREE_FOR_USER}
         returning id`,
        [mealType.getUserId(), mealType.getName(), mealType.getId()],
      )
      .catch(translateUniqueViolation);
    return { mealTypeId: requireWrittenRow(rows).id };
  }

  async deleteMealType(userId: number, mealTypeId: number): Promise<void> {
    await this.connection
      .query(`delete from meal_types where id = $2 and user_id = $1`, [userId, mealTypeId])
      .catch((error: unknown) => {
        if (isForeignKeyViolation(error)) throw new MealTypeInUseError();
        throw error;
      });
  }

  async isMealTypeInUse(mealTypeId: number): Promise<boolean> {
    const [row] = await this.connection.query<{ exists: boolean }>(
      `select exists (select 1 from meals where meal_type_id = $1) as "exists"`,
      [mealTypeId],
    );
    return row!.exists;
  }

  async getVisibleMealType(userId: number, mealTypeId: number): Promise<MealType | null> {
    const [row] = await this.connection.query<MealTypeRow>(`${VISIBLE_MEAL_TYPES} and id = $2`, [
      userId,
      mealTypeId,
    ]);
    return row ? toMealType(row) : null;
  }
}

function translateUniqueViolation(error: unknown): never {
  if (isUniqueViolation(error)) throw new MealTypeAlreadyRegisteredError();
  throw error;
}

function requireWrittenRow(rows: { id: number }[]): { id: number } {
  const [row] = rows;
  if (!row) throw new MealTypeAlreadyRegisteredError();
  return row;
}

function toMealType(row: MealTypeRow): MealType {
  return new MealType({ id: row.id, userId: row.user_id, name: row.name, position: row.position });
}
