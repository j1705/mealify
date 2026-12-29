import { RecipeListQuery } from "../../src/application/query/RecipeListQuery";
import { ItemReader } from "../../src/application/repository/ItemRepository";
import RecipeRepository from "../../src/application/repository/RecipeRepository";
import Recipe from "../../src/domain/entity/Recipe";
import RecipeItem from "../../src/domain/entity/RecipeItem";
import { RecipeAlreadyRegisteredError } from "../../src/domain/error/DomainError";
import { compareText, foldCaseAndAccents, matchesEveryWord } from "./textFolding";

export default class RecipeRepositoryMemory implements RecipeRepository {
  private recipes: Recipe[] = [];
  private nextId = 1;

  constructor(private readonly itemReader: ItemReader) {}

  async saveRecipe(recipe: Recipe): Promise<{ recipeId: number }> {
    this.ensureNameIsFree(recipe);
    const recipeId = this.nextId++;
    this.recipes.push(copyOf(recipe, recipeId, recipe.getItems()));
    return { recipeId };
  }

  async updateRecipe(recipe: Recipe): Promise<{ recipeId: number }> {
    this.ensureNameIsFree(recipe);
    this.recipes = this.recipes.map((existing) =>
      existing.getId() === recipe.getId() ? recipe : existing,
    );
    return { recipeId: recipe.getId()! };
  }

  async getRecipeById(userId: number, recipeId: number): Promise<Recipe | null> {
    const recipe = this.recipesOf(userId).find((existing) => existing.getId() === recipeId);
    return recipe ? this.withCurrentItems(recipe) : null;
  }

  async getRecipes(
    userId: number,
    { page, limit, search }: RecipeListQuery,
  ): Promise<{ recipes: Recipe[]; total: number }> {
    const found = this.recipesOf(userId)
      .filter((recipe) => matchesEveryWord(recipe.getName(), search))
      .sort(byName);
    const pageOfRecipes = found.slice((page - 1) * limit, page * limit);
    return {
      recipes: await Promise.all(pageOfRecipes.map((recipe) => this.withCurrentItems(recipe))),
      total: found.length,
    };
  }

  async deleteRecipe(userId: number, recipeId: number): Promise<void> {
    this.recipes = this.recipes.filter(
      (recipe) => recipe.getId() !== recipeId || recipe.getUserId() !== userId,
    );
  }

  private recipesOf(userId: number): Recipe[] {
    return this.recipes.filter((recipe) => recipe.getUserId() === userId);
  }

  private async withCurrentItems(recipe: Recipe): Promise<Recipe> {
    const items = await Promise.all(
      recipe.getItems().map(async (recipeItem) => {
        const item = await this.itemReader.getItemById(recipeItem.getItemId());
        return RecipeItem.create(item!, recipeItem.getQuantity());
      }),
    );
    return copyOf(recipe, recipe.getId()!, items);
  }

  private ensureNameIsFree(recipe: Recipe) {
    const name = foldCaseAndAccents(recipe.getName());
    const taken = this.recipesOf(recipe.getUserId()).some(
      (existing) =>
        existing.getId() !== recipe.getId() && foldCaseAndAccents(existing.getName()) === name,
    );
    if (taken) throw new RecipeAlreadyRegisteredError();
  }
}

function byName(a: Recipe, b: Recipe): number {
  return (
    compareText(foldCaseAndAccents(a.getName()), foldCaseAndAccents(b.getName())) ||
    a.getId()! - b.getId()!
  );
}

function copyOf(recipe: Recipe, id: number, items: RecipeItem[]): Recipe {
  return new Recipe({
    id,
    userId: recipe.getUserId(),
    name: recipe.getName(),
    servings: recipe.getServings(),
    items,
    createdAt: recipe.getCreatedAt(),
  });
}
