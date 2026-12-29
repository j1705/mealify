import Recipe from "../../../domain/entity/Recipe";
import Clock from "../../clock/Clock";
import { ItemReader } from "../../repository/ItemRepository";
import RecipeRepository from "../../repository/RecipeRepository";
import buildRecipeItems from "../../service/buildRecipeItems";
import { RecipeInput, RecipeMutationOutput } from "./RecipeMutation";

export default class CreateRecipeUseCase {
  constructor(
    readonly recipeRepository: RecipeRepository,
    readonly itemReader: ItemReader,
    readonly clock: Clock,
  ) {}

  async execute(
    userId: number,
    { name, servings, items }: RecipeInput,
  ): Promise<RecipeMutationOutput> {
    const recipeItems = await buildRecipeItems(this.itemReader, items);
    const recipe = Recipe.create({ userId, name, servings, items: recipeItems }, this.clock.now());
    const { recipeId } = await this.recipeRepository.saveRecipe(recipe);
    return { message: "Recipe created!", recipeId };
  }
}
