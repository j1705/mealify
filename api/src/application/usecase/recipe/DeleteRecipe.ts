import RecipeRepository from "../../repository/RecipeRepository";
import findOwnRecipe from "../../service/findOwnRecipe";

export type DeleteRecipeOutput = { message: string };

export default class DeleteRecipeUseCase {
  constructor(readonly recipeRepository: RecipeRepository) {}

  async execute(userId: number, recipeId: number): Promise<DeleteRecipeOutput> {
    await findOwnRecipe(this.recipeRepository, userId, recipeId);
    await this.recipeRepository.deleteRecipe(userId, recipeId);
    return { message: "Recipe deleted!" };
  }
}
