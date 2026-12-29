import { MealListQuery } from "../../../application/query/MealListQuery";
import MealRepository, {
  DailyTotals,
  DatedDailyTotals,
} from "../../../application/repository/MealRepository";
import Meal from "../../../domain/entity/Meal";
import MealItem from "../../../domain/entity/MealItem";
import MealRecipe from "../../../domain/entity/MealRecipe";
import { MealNotFoundError } from "../../../domain/error/DomainError";
import DatabaseConnection from "../../database/DatabaseConnection";
import QueryParams from "../../database/QueryParams";
import toNumberOrNull from "../../database/toNumberOrNull";

type MealRow = {
  id: number;
  user_id: number;
  meal_type_id: number;
  meal_type_name: string;
  description: string | null;
  date: string;
  calories: string;
  protein: string;
  carbohydrate: string;
  fat: string;
  created_at: Date;
};

type MealRecipeRow = {
  id: number;
  meal_id: number;
  recipe_id: number | null;
  name: string;
  portions: string;
  customized: boolean;
};

type MealItemRow = {
  meal_id: number;
  meal_recipe_id: number | null;
  item_id: number;
  name: string;
  unit: string;
  quantity: string;
  calories: string;
  protein: string;
  carbohydrate: string;
  fat: string;
  fiber: string | null;
};

type DailyTotalsRow = Omit<DatedDailyTotals, "fiber"> & {
  fiberAmount: number | null;
  itemsWithoutFiber: number;
};

const MEAL_COLUMNS = [
  "meal_type_id",
  "description",
  "calories",
  "protein",
  "carbohydrate",
  "fat",
  "date",
] as const;

const MEAL_ITEM_COLUMNS = [
  { name: "item_id", type: "int" },
  { name: "quantity", type: "numeric" },
  { name: "calories", type: "numeric" },
  { name: "protein", type: "numeric" },
  { name: "carbohydrate", type: "numeric" },
  { name: "fat", type: "numeric" },
  { name: "fiber", type: "numeric" },
] as const;

const MEAL_RECIPE_COLUMNS = [
  { name: "position", type: "smallint" },
  { name: "recipe_id", type: "int" },
  { name: "name", type: "text" },
  { name: "portions", type: "numeric" },
  { name: "customized", type: "boolean" },
] as const;

type MealColumn = (typeof MEAL_COLUMNS)[number];
type MealItemColumn = (typeof MEAL_ITEM_COLUMNS)[number]["name"];
type MealRecipeColumn = (typeof MEAL_RECIPE_COLUMNS)[number]["name"];

const MEAL_ITEM_COLUMN_LIST = MEAL_ITEM_COLUMNS.map((column) => column.name).join(", ");
const MEAL_RECIPE_COLUMN_LIST = MEAL_RECIPE_COLUMNS.map((column) => column.name).join(", ");

export default class MealRepositoryDatabase implements MealRepository {
  constructor(readonly connection: DatabaseConnection) {}

  async saveMeal(meal: Meal): Promise<{ mealId: number }> {
    const params = new QueryParams();
    const values = {
      ...mealValues(meal),
      user_id: meal.getUserId(),
      created_at: meal.getCreatedAt(),
    };
    const columns = [...MEAL_COLUMNS, "user_id", "created_at"] as const;
    const placeholders = columns.map((column) => params.add(values[column]));
    const [row] = await this.connection.query<{ id: number }>(
      `with new_meal as (
         insert into meals (${columns.join(", ")})
         values (${placeholders.join(", ")})
         returning id
       ), new_recipes as (
         ${insertMealRecipesOf("new_meal", meal, params)}
       ), new_items as (
         ${insertMealItemsOf("new_meal", meal, params)}
       )
       select id from new_meal`,
      params.getValues(),
    );
    return { mealId: row!.id };
  }

  async updateMeal(meal: Meal): Promise<{ mealId: number }> {
    const params = new QueryParams();
    const values = mealValues(meal);
    const assignments = MEAL_COLUMNS.map((column) => `${column} = ${params.add(values[column])}`);
    const [row] = await this.connection.query<{ id: number }>(
      `with updated_meal as (
         update meals
         set ${assignments.join(", ")}
         where id = ${params.add(meal.getId())} and user_id = ${params.add(meal.getUserId())}
         returning id
       ), old_items as (
         delete from meal_items where meal_id = (select id from updated_meal)
       ), old_recipes as (
         delete from meal_recipes where meal_id = (select id from updated_meal)
       ), new_recipes as (
         ${insertMealRecipesOf("updated_meal", meal, params)}
       ), new_items as (
         ${insertMealItemsOf("updated_meal", meal, params)}
       )
       select id from updated_meal`,
      params.getValues(),
    );
    if (!row) throw new MealNotFoundError();
    return { mealId: row.id };
  }

  async getMealById(userId: number, mealId: number): Promise<Meal | null> {
    const [meal] = await this.findMeals(`where m.user_id = $1 and m.id = $2`, [userId, mealId]);
    return meal ?? null;
  }

  async getMeals(
    userId: number,
    { page, limit, ...filter }: MealListQuery,
  ): Promise<{ meals: Meal[]; total: number }> {
    const listParams = new QueryParams();
    const listFilter = mealListFilter(userId, filter, listParams);
    const countParams = new QueryParams();
    const countFilter = mealListFilter(userId, filter, countParams);
    const [meals, [count]] = await Promise.all([
      this.findMeals(
        `${listFilter} order by m.date desc, m.id desc
         limit ${listParams.add(limit)} offset ${listParams.add((page - 1) * limit)}`,
        listParams.getValues(),
      ),
      this.connection.query<{ total: number }>(
        `select count(*)::int as total from meals m ${countFilter}`,
        countParams.getValues(),
      ),
    ]);
    return { meals, total: count!.total };
  }

  async getDailyTotals(userId: number, date: string): Promise<DailyTotals> {
    const [{ mealCount, calories, carbohydrate, protein, fat, fiber }] =
      (await this.getDailyTotalsInRange(userId, date, date)) as [DatedDailyTotals];
    return { mealCount, calories, carbohydrate, protein, fat, fiber };
  }

  async getDailyTotalsInRange(
    userId: number,
    from: string,
    to: string,
  ): Promise<DatedDailyTotals[]> {
    const rows = await this.connection.query<DailyTotalsRow>(
      `select day::date::text as date,
              count(m.id)::int as "mealCount",
              coalesce(sum(m.calories), 0)::float8 as calories,
              coalesce(sum(m.carbohydrate), 0)::float8 as carbohydrate,
              coalesce(sum(m.protein), 0)::float8 as protein,
              coalesce(sum(m.fat), 0)::float8 as fat,
              case when count(m.id) = 0 then 0 else sum(f.amount)::float8 end as "fiberAmount",
              coalesce(sum(f.items_without_data), 0)::int as "itemsWithoutFiber"
       from generate_series($2::date, $3::date, interval '1 day') as day
       left join meals m on m.user_id = $1 and m.date = day::date
       left join lateral (
         select sum(mi.fiber) as amount,
                count(*) filter (where mi.fiber is null) as items_without_data
         from meal_items mi
         where mi.meal_id = m.id
       ) f on true
       group by day
       order by day`,
      [userId, from, to],
    );
    return rows.map(toDatedDailyTotals);
  }

  async deleteMeal(userId: number, mealId: number): Promise<void> {
    await this.connection.query(`delete from meals where user_id = $1 and id = $2`, [
      userId,
      mealId,
    ]);
  }

  private async findMeals(filter: string, params: unknown[]): Promise<Meal[]> {
    const rows = await this.connection.query<MealRow>(
      `select m.id, m.user_id, m.meal_type_id, mt.name as meal_type_name, m.description, m.date::text as date,
              m.calories, m.protein, m.carbohydrate, m.fat, m.created_at
       from meals m
       join meal_types mt on mt.id = m.meal_type_id
       ${filter}`,
      params,
    );
    if (rows.length === 0) return [];
    const mealIds = rows.map((row) => row.id);
    const [recipeRows, itemRows] = await Promise.all([
      this.findMealRecipes(mealIds),
      this.findMealItems(mealIds),
    ]);
    const recipeRowsByMealId = groupByMealId(recipeRows);
    const itemRowsByMealId = groupByMealId(itemRows);
    return rows.map((row) =>
      toMeal(row, recipeRowsByMealId.get(row.id) ?? [], itemRowsByMealId.get(row.id) ?? []),
    );
  }

  private async findMealRecipes(mealIds: number[]): Promise<MealRecipeRow[]> {
    return this.connection.query<MealRecipeRow>(
      `select id, meal_id, recipe_id, name, portions, customized
       from meal_recipes
       where meal_id = any($1)
       order by position`,
      [mealIds],
    );
  }

  private async findMealItems(mealIds: number[]): Promise<MealItemRow[]> {
    return this.connection.query<MealItemRow>(
      `select mi.meal_id, mi.meal_recipe_id, mi.item_id, i.name, i.unit, mi.quantity, mi.calories, mi.protein,
              mi.carbohydrate, mi.fat, mi.fiber
       from meal_items mi
       join items i on i.id = mi.item_id
       where mi.meal_id = any($1)
       order by mi.id`,
      [mealIds],
    );
  }
}

function mealListFilter(
  userId: number,
  { mealTypeId, date }: Omit<MealListQuery, "page" | "limit">,
  params: QueryParams,
): string {
  const owner = params.add(userId);
  const mealType = params.add(mealTypeId ?? null);
  const day = params.add(date ?? null);
  return `where m.user_id = ${owner}
          and (${mealType}::int is null or m.meal_type_id = ${mealType}::int)
          and (${day}::date is null or m.date = ${day}::date)`;
}

function mealValues(meal: Meal): Record<MealColumn, unknown> {
  return {
    meal_type_id: meal.getMealType().id,
    description: meal.getDescription(),
    date: meal.getDate(),
    calories: meal.getCalories(),
    ...meal.getMacronutrients(),
  };
}

function mealItemValues(items: MealItem[]): Record<MealItemColumn, unknown[]> {
  return {
    item_id: items.map((item) => item.getItemId()),
    quantity: items.map((item) => item.getQuantity()),
    calories: items.map((item) => item.getCalories()),
    protein: items.map((item) => item.getMacronutrients().protein),
    carbohydrate: items.map((item) => item.getMacronutrients().carbohydrate),
    fat: items.map((item) => item.getMacronutrients().fat),
    fiber: items.map((item) => item.getFiber()),
  };
}

function mealRecipeValues(recipes: MealRecipe[]): Record<MealRecipeColumn, unknown[]> {
  return {
    position: recipes.map((_, position) => position),
    recipe_id: recipes.map((recipe) => recipe.getRecipeId()),
    name: recipes.map((recipe) => recipe.getName()),
    portions: recipes.map((recipe) => recipe.getPortions()),
    customized: recipes.map((recipe) => recipe.isCustomized()),
  };
}

function insertMealRecipesOf(mealSource: string, meal: Meal, params: QueryParams): string {
  const values = mealRecipeValues(meal.getRecipes());
  const arrays = MEAL_RECIPE_COLUMNS.map(
    ({ name, type }) => `${params.add(values[name])}::${type}[]`,
  );
  return `insert into meal_recipes (meal_id, ${MEAL_RECIPE_COLUMN_LIST})
         select ${mealSource}.id, ${MEAL_RECIPE_COLUMN_LIST}
         from ${mealSource}, unnest(${arrays.join(", ")}) as x(${MEAL_RECIPE_COLUMN_LIST})
         returning id, position`;
}

function insertMealItemsOf(mealSource: string, meal: Meal, params: QueryParams): string {
  const values = mealItemValues(meal.getAllItems());
  const arrays = MEAL_ITEM_COLUMNS.map(
    ({ name, type }) => `${params.add(values[name])}::${type}[]`,
  );
  const recipePositions = params.add(recipePositionOfEachItem(meal));
  return `insert into meal_items (meal_id, meal_recipe_id, ${MEAL_ITEM_COLUMN_LIST})
         select ${mealSource}.id, new_recipes.id, ${MEAL_ITEM_COLUMN_LIST}
         from ${mealSource}
         cross join unnest(${arrays.join(", ")}, ${recipePositions}::smallint[])
           with ordinality as x(${MEAL_ITEM_COLUMN_LIST}, recipe_position, item_position)
         left join new_recipes on new_recipes.position = x.recipe_position
         order by x.item_position`;
}

function recipePositionOfEachItem(meal: Meal): (number | null)[] {
  return [
    ...meal.getItems().map(() => null),
    ...meal.getRecipes().flatMap((recipe, position) => recipe.getItems().map(() => position)),
  ];
}

function groupByMealId<Row extends { meal_id: number }>(rows: Row[]): Map<number, Row[]> {
  const groups = new Map<number, Row[]>();
  for (const row of rows) {
    const group = groups.get(row.meal_id) ?? [];
    group.push(row);
    groups.set(row.meal_id, group);
  }
  return groups;
}

function toMeal(row: MealRow, recipeRows: MealRecipeRow[], itemRows: MealItemRow[]): Meal {
  const itemsOf = (mealRecipeId: number | null) =>
    itemRows.filter((itemRow) => itemRow.meal_recipe_id === mealRecipeId).map(toMealItem);
  return new Meal({
    id: row.id,
    userId: row.user_id,
    mealType: { id: row.meal_type_id, name: row.meal_type_name },
    description: row.description,
    date: row.date,
    items: itemsOf(null),
    recipes: recipeRows.map((recipeRow) => toMealRecipe(recipeRow, itemsOf(recipeRow.id))),
    calories: Number(row.calories),
    carbohydrate: Number(row.carbohydrate),
    protein: Number(row.protein),
    fat: Number(row.fat),
    createdAt: row.created_at,
  });
}

function toDatedDailyTotals({
  fiberAmount,
  itemsWithoutFiber,
  ...totals
}: DailyTotalsRow): DatedDailyTotals {
  return { ...totals, fiber: { amount: fiberAmount, itemsWithoutData: itemsWithoutFiber } };
}

function toMealRecipe(row: MealRecipeRow, items: MealItem[]): MealRecipe {
  return new MealRecipe({
    recipeId: row.recipe_id,
    name: row.name,
    portions: Number(row.portions),
    customized: row.customized,
    items,
  });
}

function toMealItem(row: MealItemRow): MealItem {
  return new MealItem({
    itemId: row.item_id,
    name: row.name,
    unit: row.unit,
    quantity: Number(row.quantity),
    calories: Number(row.calories),
    carbohydrate: Number(row.carbohydrate),
    protein: Number(row.protein),
    fat: Number(row.fat),
    fiber: toNumberOrNull(row.fiber),
  });
}
