import { PaginatedOutput, toPaginatedOutput } from "../../mapper/PaginationMapper";
import { RecipeOutput, toRecipeOutput } from "../../mapper/RecipeOutputMapper";
import { RecipeListQuery } from "../../query/RecipeListQuery";
import RecipeRepository from "../../repository/RecipeRepository";

export default class GetRecipesUseCase {
  constructor(readonly recipeRepository: RecipeRepository) {}

  async execute(userId: number, query: RecipeListQuery): Promise<PaginatedOutput<RecipeOutput>> {
    const { recipes, total } = await this.recipeRepository.getRecipes(userId, query);
    return toPaginatedOutput(recipes.map(toRecipeOutput), total, query);
  }
}
