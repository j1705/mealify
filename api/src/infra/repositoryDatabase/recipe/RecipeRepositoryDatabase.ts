import { RecipeListQuery } from "../../../application/query/RecipeListQuery";
import RecipeRepository from "../../../application/repository/RecipeRepository";
import Recipe from "../../../domain/entity/Recipe";
import RecipeItem from "../../../domain/entity/RecipeItem";
import { RecipeAlreadyRegisteredError } from "../../../domain/error/DomainError";
import DatabaseConnection from "../../database/DatabaseConnection";
import { isUniqueViolation } from "../../database/postgresErrors";
import { ItemRow, toItem } from "../item/itemRow";
import { nameMatchesEveryPattern, wordPatterns } from "../nameSearch";

type RecipeRow = {
  id: number;
  user_id: number;
  name: string;
  servings: string;
  created_at: Date;
};

type RecipeItemRow = ItemRow & { recipe_id: number; quantity: string };

const NAME_FREE_FOR_USER = `not exists (
  select 1 from recipes
  where user_id = $1
    and lower(unaccent(name)) = lower(unaccent($2::text))
    and id is distinct from $3::integer
)`;

export default class RecipeRepositoryDatabase implements RecipeRepository {
  constructor(readonly connection: DatabaseConnection) {}

  async saveRecipe(recipe: Recipe): Promise<{ recipeId: number }> {
    return this.write(
      `with new_recipe as (
         insert into recipes (user_id, name, servings, created_at)
         select $1, $2::text, $4, $7
         where ${NAME_FREE_FOR_USER}
         returning id
       ), new_items as (
         ${insertItemsOf("new_recipe")}
       )
       select id from new_recipe`,
      [...recipeParams(recipe), recipe.getCreatedAt()],
    );
  }

  async updateRecipe(recipe: Recipe): Promise<{ recipeId: number }> {
    return this.write(
      `with updated_recipe as (
         update recipes
         set name = $2::text, servings = $4
         where id = $3 and user_id = $1 and ${NAME_FREE_FOR_USER}
         returning id
       ), old_items as (
         delete from recipe_items where recipe_id = (select id from updated_recipe)
       ), new_items as (
         ${insertItemsOf("updated_recipe")}
       )
       select id from updated_recipe`,
      recipeParams(recipe),
    );
  }

  async getRecipeById(userId: number, recipeId: number): Promise<Recipe | null> {
    const rows = await this.connection.query<RecipeRow>(
      `select * from recipes where user_id = $1 and id = $2`,
      [userId, recipeId],
    );
    const [recipe] = await this.withItems(rows);
    return recipe ?? null;
  }

  async getRecipes(
    userId: number,
    { page, limit, search }: RecipeListQuery,
  ): Promise<{ recipes: Recipe[]; total: number }> {
    const patterns = wordPatterns(search);
    const filter = `where user_id = $1 and ${nameMatchesEveryPattern("$2")}`;
    const [rows, [count]] = await Promise.all([
      this.connection.query<RecipeRow>(
        `select * from recipes ${filter}
         order by lower(unaccent(name)), id
         limit $3 offset $4`,
        [userId, patterns, limit, (page - 1) * limit],
      ),
      this.connection.query<{ total: number }>(
        `select count(*)::int as total from recipes ${filter}`,
        [userId, patterns],
      ),
    ]);
    return { recipes: await this.withItems(rows), total: count!.total };
  }

  async deleteRecipe(userId: number, recipeId: number): Promise<void> {
    await this.connection.query(`delete from recipes where user_id = $1 and id = $2`, [
      userId,
      recipeId,
    ]);
  }

  private async write(statement: string, params: unknown[]): Promise<{ recipeId: number }> {
    const [row] = await this.connection
      .query<{ id: number }>(statement, params)
      .catch(translateUniqueViolation);
    if (!row) throw new RecipeAlreadyRegisteredError();
    return { recipeId: row.id };
  }

  private async withItems(rows: RecipeRow[]): Promise<Recipe[]> {
    if (rows.length === 0) return [];
    const itemRows = await this.connection.query<RecipeItemRow>(
      `select i.*, ri.recipe_id, ri.quantity
       from recipe_items ri
       join items i on i.id = ri.item_id
       where ri.recipe_id = any($1)
       order by ri.id`,
      [rows.map((row) => row.id)],
    );
    return rows.map((row) =>
      toRecipe(
        row,
        itemRows.filter((itemRow) => itemRow.recipe_id === row.id),
      ),
    );
  }
}

function insertItemsOf(recipeSource: string): string {
  return `insert into recipe_items (recipe_id, item_id, quantity)
         select ${recipeSource}.id, item_id, quantity
         from ${recipeSource},
              unnest($5::int[], $6::numeric[]) with ordinality as x(item_id, quantity, position)
         order by position`;
}

function recipeParams(recipe: Recipe): unknown[] {
  const items = recipe.getItems();
  return [
    recipe.getUserId(),
    recipe.getName(),
    recipe.getId() ?? null,
    recipe.getServings(),
    items.map((item) => item.getItemId()),
    items.map((item) => item.getQuantity()),
  ];
}

function translateUniqueViolation(error: unknown): never {
  if (isUniqueViolation(error)) throw new RecipeAlreadyRegisteredError();
  throw error;
}

function toRecipe(row: RecipeRow, itemRows: RecipeItemRow[]): Recipe {
  return new Recipe({
    id: row.id,
    userId: row.user_id,
    name: row.name,
    servings: Number(row.servings),
    items: itemRows.map((itemRow) => RecipeItem.create(toItem(itemRow), Number(itemRow.quantity))),
    createdAt: row.created_at,
  });
}
