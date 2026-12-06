import TagRepository from "../../../application/repository/TagRepository";
import Tag from "../../../domain/entity/Tag";
import { TagAlreadyRegisteredError, TagInUseError } from "../../../domain/error/DomainError";
import DatabaseConnection from "../../database/DatabaseConnection";
import { isForeignKeyViolation, isUniqueViolation } from "../../database/postgresErrors";

type TagRow = {
  id: number;
  user_id: number | null;
  name: string;
  position: number | null;
};

const VISIBLE_TAGS = `select id, user_id, name, position
                      from tags
                      where (user_id is null or user_id = $1)`;

const NAME_FREE_FOR_USER = `not exists (
  select 1 from tags
  where (user_id is null or user_id = $1)
    and lower(unaccent(name)) = lower(unaccent($2::text))
    and id is distinct from $3::integer
)`;

export default class TagRepositoryDatabase implements TagRepository {
  constructor(readonly connection: DatabaseConnection) {}

  async getVisibleTags(userId: number): Promise<Tag[]> {
    const rows = await this.connection.query<TagRow>(
      `${VISIBLE_TAGS} order by position nulls last, lower(unaccent(name)), id`,
      [userId],
    );
    return rows.map(toTag);
  }

  async saveTag(tag: Tag): Promise<{ tagId: number }> {
    const rows = await this.connection
      .query<{ id: number }>(
        `insert into tags (user_id, name)
         select $1, $2::text
         where ${NAME_FREE_FOR_USER}
         returning id`,
        [tag.getUserId(), tag.getName(), null],
      )
      .catch(translateUniqueViolation);
    return { tagId: requireWrittenRow(rows).id };
  }

  async updateTag(tag: Tag): Promise<{ tagId: number }> {
    const rows = await this.connection
      .query<{ id: number }>(
        `update tags set name = $2::text
         where id = $3 and user_id = $1 and ${NAME_FREE_FOR_USER}
         returning id`,
        [tag.getUserId(), tag.getName(), tag.getId()],
      )
      .catch(translateUniqueViolation);
    return { tagId: requireWrittenRow(rows).id };
  }

  async deleteTag(userId: number, tagId: number): Promise<void> {
    await this.connection
      .query(`delete from tags where id = $2 and user_id = $1`, [userId, tagId])
      .catch((error: unknown) => {
        if (isForeignKeyViolation(error)) throw new TagInUseError();
        throw error;
      });
  }

  async isTagInUse(tagId: number): Promise<boolean> {
    const [row] = await this.connection.query<{ exists: boolean }>(
      `select exists (select 1 from meals where tag_id = $1) as "exists"`,
      [tagId],
    );
    return row!.exists;
  }

  async getVisibleTag(userId: number, tagId: number): Promise<Tag | null> {
    const [row] = await this.connection.query<TagRow>(`${VISIBLE_TAGS} and id = $2`, [
      userId,
      tagId,
    ]);
    return row ? toTag(row) : null;
  }
}

function translateUniqueViolation(error: unknown): never {
  if (isUniqueViolation(error)) throw new TagAlreadyRegisteredError();
  throw error;
}

function requireWrittenRow(rows: { id: number }[]): { id: number } {
  const [row] = rows;
  if (!row) throw new TagAlreadyRegisteredError();
  return row;
}

function toTag(row: TagRow): Tag {
  return new Tag({ id: row.id, userId: row.user_id, name: row.name, position: row.position });
}
