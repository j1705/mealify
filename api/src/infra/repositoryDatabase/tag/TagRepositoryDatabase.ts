import TagRepository from "../../../application/repository/TagRepository";
import Tag from "../../../domain/entity/Tag";
import { TagAlreadyRegisteredError } from "../../../domain/error/DomainError";
import DatabaseConnection from "../../database/DatabaseConnection";
import { isUniqueViolation } from "../../database/postgresErrors";

type TagRow = {
  id: number;
  user_id: number | null;
  name: string;
  position: number | null;
};

const VISIBLE_TAGS = `select id, user_id, name, position
                      from tags
                      where (user_id is null or user_id = $1)`;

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
         where not exists (
           select 1 from tags
           where (user_id is null or user_id = $1)
             and lower(unaccent(name)) = lower(unaccent($2::text))
         )
         returning id`,
        [tag.getUserId(), tag.getName()],
      )
      .catch((error: unknown) => {
        if (isUniqueViolation(error)) throw new TagAlreadyRegisteredError();
        throw error;
      });
    const [row] = rows;
    if (!row) throw new TagAlreadyRegisteredError();
    return { tagId: row.id };
  }

  async getVisibleTag(userId: number, tagId: number): Promise<Tag | null> {
    const [row] = await this.connection.query<TagRow>(`${VISIBLE_TAGS} and id = $2`, [
      userId,
      tagId,
    ]);
    return row ? toTag(row) : null;
  }
}

function toTag(row: TagRow): Tag {
  return new Tag({ id: row.id, userId: row.user_id, name: row.name, position: row.position });
}
