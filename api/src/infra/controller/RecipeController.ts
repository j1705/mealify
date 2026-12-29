import CreateRecipeUseCase from "../../application/usecase/recipe/CreateRecipe";
import DeleteRecipeUseCase from "../../application/usecase/recipe/DeleteRecipe";
import GetRecipeUseCase from "../../application/usecase/recipe/GetRecipe";
import GetRecipesUseCase from "../../application/usecase/recipe/GetRecipes";
import { RecipeInput } from "../../application/usecase/recipe/RecipeMutation";
import UpdateRecipeUseCase from "../../application/usecase/recipe/UpdateRecipe";
import HandleId from "../http/HandleId";
import HandlePagination from "../http/HandlePagination";
import HandleSearch from "../http/HandleSearch";
import HttpServer from "../http/HttpServer";
import RequestAuthenticator from "../http/RequestAuthenticator";
import validateItemQuantities from "../http/validateItemQuantities";

export default class RecipeController {
  constructor(
    readonly httpServer: HttpServer,
    readonly authenticator: RequestAuthenticator,
    readonly createRecipe: CreateRecipeUseCase,
    readonly getRecipes: GetRecipesUseCase,
    readonly getRecipe: GetRecipeUseCase,
    readonly updateRecipe: UpdateRecipeUseCase,
    readonly deleteRecipe: DeleteRecipeUseCase,
  ) {
    httpServer.register(
      "post",
      "/recipes",
      authenticator.guard(async ({ body }, userId) =>
        createRecipe.execute(userId, recipeInputOf(body)),
      ),
      201,
    );
    httpServer.register(
      "get",
      "/recipes",
      authenticator.guard(async ({ query }, userId) => {
        const pagination = new HandlePagination(query);
        const search = new HandleSearch(query.search);
        return getRecipes.execute(userId, {
          ...pagination.getValue(),
          search: search.getValue(),
        });
      }),
    );
    httpServer.register(
      "get",
      "/recipes/:recipeId",
      authenticator.guard(async ({ params }, userId) => {
        const recipeId = new HandleId(params.recipeId);
        return getRecipe.execute(userId, recipeId.getValue());
      }),
    );
    httpServer.register(
      "put",
      "/recipes/:recipeId",
      authenticator.guard(async ({ params, body }, userId) => {
        const recipeId = new HandleId(params.recipeId);
        return updateRecipe.execute(userId, recipeId.getValue(), recipeInputOf(body));
      }),
    );
    httpServer.register(
      "delete",
      "/recipes/:recipeId",
      authenticator.guard(async ({ params }, userId) => {
        const recipeId = new HandleId(params.recipeId);
        return deleteRecipe.execute(userId, recipeId.getValue());
      }),
    );
  }
}

function recipeInputOf(body: unknown): RecipeInput {
  const { name, servings, items } = (body ?? {}) as Partial<Record<keyof RecipeInput, unknown>>;
  validateItemQuantities(items);
  return { name, servings, items } as RecipeInput;
}
