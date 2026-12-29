import { test as base, expect, type APIRequestContext } from "@playwright/test";
import { API_URL } from "../env";

type ItemInput = {
  name: string;
  unit: "g" | "ml" | "unit";
  calories: number;
  protein: number;
  carbohydrate: number;
  fat: number;
  fiber?: number | null;
};

export type SystemMealTypeName = "Café da manhã" | "Lanche da manhã" | "Almoço" | "Lanche da tarde" | "Jantar" | "Ceia";

type MealInput = {
  mealType: SystemMealTypeName | { id: number };
  description?: string;
  date: string;
  items: { itemId: number; quantity: number }[];
};

type RecipeInput = {
  name: string;
  servings: number;
  items: { itemId: number; quantity: number }[];
};

class TestData {
  private itemIds = new Set<number>();
  private mealIds = new Set<number>();
  private mealTypeIdsByName: Promise<Map<string, number>> | undefined;
  readonly suffix = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

  constructor(private readonly api: APIRequestContext) {}

  async createItem(input: ItemInput): Promise<number> {
    const response = await this.api.post("/items", { data: input });
    expect(response.status(), await response.text()).toBe(201);
    const { itemId } = await response.json();
    this.itemIds.add(itemId);
    return itemId;
  }

  async createMeal({ mealType, ...input }: MealInput): Promise<number> {
    const mealTypeId = typeof mealType === "string" ? await this.mealTypeId(mealType) : mealType.id;
    const response = await this.api.post("/meals", { data: { ...input, mealTypeId } });
    expect(response.status(), await response.text()).toBe(201);
    const { mealId } = await response.json();
    this.mealIds.add(mealId);
    return mealId;
  }

  async createRecipe(input: RecipeInput): Promise<number> {
    const response = await this.api.post("/recipes", { data: input });
    expect(response.status(), await response.text()).toBe(201);
    return (await response.json()).recipeId;
  }

  async deleteRecipe(recipeId: number) {
    const response = await this.api.delete(`/recipes/${recipeId}`);
    expect(response.status(), await response.text()).toBe(200);
  }

  private async deleteOwnRecipes() {
    const { data } = await (await this.api.get("/recipes?limit=100")).json();
    for (const { id } of data) await this.api.delete(`/recipes/${id}`);
  }

  async createMealType(name: string): Promise<number> {
    const response = await this.api.post("/meal-types", { data: { name } });
    expect(response.status(), await response.text()).toBe(201);
    const { id } = await response.json();
    return id;
  }

  async deleteMeal(mealId: number) {
    const response = await this.api.delete(`/meals/${mealId}`);
    expect(response.status(), await response.text()).toBe(200);
    this.mealIds.delete(mealId);
  }

  async getMeal(mealId: number) {
    return this.api.get(`/meals/${mealId}`);
  }

  async findItemByName(name: string): Promise<{ id: number; calories: number } | undefined> {
    const { data } = await (await this.api.get("/items", { params: { search: name } })).json();
    const item = data.find((i: { name: string }) => i.name === name);
    if (item) this.itemIds.add(item.id);
    return item;
  }

  async mealTypeId(name: SystemMealTypeName): Promise<number> {
    this.mealTypeIdsByName ??= this.api
      .get("/meal-types")
      .then((response) => response.json())
      .then((mealTypes: { id: number; name: string }[]) => new Map(mealTypes.map((mealType) => [mealType.name, mealType.id])));
    return (await this.mealTypeIdsByName).get(name)!;
  }

  async listOwnMeals(): Promise<{ id: number; mealType: { name: string } }[]> {
    const { data } = await (await this.api.get("/meals?limit=100")).json();
    for (const meal of data) this.mealIds.add(meal.id);
    return data;
  }

  async cleanup() {
    const [, items] = await Promise.all([
      this.listOwnMeals(),
      this.api.get("/items", { params: { search: this.suffix, limit: 100 } }).then((r) => r.json()),
    ]);
    for (const item of items.data) if (item.name.includes(this.suffix)) this.itemIds.add(item.id);

    await this.deleteOwnRecipes();
    for (const id of this.mealIds) await this.api.delete(`/meals/${id}`);
    for (const id of this.itemIds) await this.api.delete(`/items/${id}`);
  }
}

export const PASSWORD = "correct horse battery";
export const USER_NAME = "E2E User";

export function uniqueEmail(label = "e2e") {
  return `${label}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}@example.com`;
}

export async function registerThrough(api: APIRequestContext, email = uniqueEmail()) {
  const response = await api.post("/auth/register", { data: { name: USER_NAME, email, password: PASSWORD } });
  expect(response.status(), await response.text()).toBe(201);
  return email;
}

type Fixtures = {
  loggedIn: boolean;
  api: APIRequestContext;
  data: TestData;
};

export const test = base.extend<Fixtures>({
  loggedIn: [true, { option: true }],
  api: [
    async ({ playwright, context, loggedIn }, use) => {
      const api = await playwright.request.newContext({ baseURL: API_URL });
      if (loggedIn) {
        await registerThrough(api);
        await context.addCookies((await api.storageState()).cookies);
      }
      await use(api);
      await api.dispose();
    },
    { auto: true },
  ],
  data: async ({ api }, use) => {
    const data = new TestData(api);
    await use(data);
    await data.cleanup();
  },
});

export { expect };
