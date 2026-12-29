import { ItemReader } from "../../repository/ItemRepository";
import RecipeRepository from "../../repository/RecipeRepository";
import buildRecipeItems from "../../service/buildRecipeItems";
import findOwnRecipe from "../../service/findOwnRecipe";
import { RecipeInput, RecipeMutationOutput } from "./RecipeMutation";

export default class UpdateRecipeUseCase {
  constructor(
    readonly recipeRepository: RecipeRepository,
    readonly itemReader: ItemReader,
  ) {}

  async execute(
    userId: number,
    recipeId: number,
    { name, servings, items }: RecipeInput,
  ): Promise<RecipeMutationOutput> {
    const existingRecipe = await findOwnRecipe(this.recipeRepository, userId, recipeId);
    const recipeItems = await buildRecipeItems(this.itemReader, items);
    const recipe = existingRecipe.update({ name, servings, items: recipeItems });
    await this.recipeRepository.updateRecipe(recipe);
    return { message: "Recipe updated!", recipeId };
  }
}
