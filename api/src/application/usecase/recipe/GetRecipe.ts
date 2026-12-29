import { RecipeOutput, toRecipeOutput } from "../../mapper/RecipeOutputMapper";
import RecipeRepository from "../../repository/RecipeRepository";
import findOwnRecipe from "../../service/findOwnRecipe";

export default class GetRecipeUseCase {
  constructor(readonly recipeRepository: RecipeRepository) {}

  async execute(userId: number, recipeId: number): Promise<RecipeOutput> {
    return toRecipeOutput(await findOwnRecipe(this.recipeRepository, userId, recipeId));
  }
}
