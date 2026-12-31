import AuthenticateUseCase from "./application/usecase/auth/Authenticate";
import GetCurrentUserUseCase from "./application/usecase/auth/GetCurrentUser";
import LoginUseCase from "./application/usecase/auth/Login";
import LogoutUseCase from "./application/usecase/auth/Logout";
import RegisterUserUseCase from "./application/usecase/auth/RegisterUser";
import SessionStarter from "./application/service/SessionStarter";
import GetUserGoalsUseCase from "./application/usecase/goals/GetUserGoals";
import UpdateUserGoalsUseCase from "./application/usecase/goals/UpdateUserGoals";
import CreateItemUseCase from "./application/usecase/item/CreateItem";
import DeleteItemUseCase from "./application/usecase/item/DeleteItem";
import GetItemUseCase from "./application/usecase/item/GetItem";
import GetItemsUseCase from "./application/usecase/item/GetItems";
import GetMostUsedItemsUseCase from "./application/usecase/item/GetMostUsedItems";
import UpdateItemUseCase from "./application/usecase/item/UpdateItem";
import CreateMealUseCase from "./application/usecase/meal/CreateMeal";
import DeleteMealUseCase from "./application/usecase/meal/DeleteMeal";
import GetDailyTotalsUseCase from "./application/usecase/meal/GetDailyTotals";
import GetDailyTotalsInRangeUseCase from "./application/usecase/meal/GetDailyTotalsInRange";
import GetMealUseCase from "./application/usecase/meal/GetMeal";
import GetMealsUseCase from "./application/usecase/meal/GetMeals";
import UpdateMealUseCase from "./application/usecase/meal/UpdateMeal";
import CreateMealTypeUseCase from "./application/usecase/mealType/CreateMealType";
import DeleteMealTypeUseCase from "./application/usecase/mealType/DeleteMealType";
import GetMealTypesUseCase from "./application/usecase/mealType/GetMealTypes";
import UpdateMealTypeUseCase from "./application/usecase/mealType/UpdateMealType";
import CreateRecipeUseCase from "./application/usecase/recipe/CreateRecipe";
import DeleteRecipeUseCase from "./application/usecase/recipe/DeleteRecipe";
import GetRecipeUseCase from "./application/usecase/recipe/GetRecipe";
import GetRecipesUseCase from "./application/usecase/recipe/GetRecipes";
import UpdateRecipeUseCase from "./application/usecase/recipe/UpdateRecipe";
import CryptoSessionTokens from "./infra/auth/CryptoSessionTokens";
import LoginAttemptsMemory from "./infra/auth/LoginAttemptsMemory";
import ScryptPasswordHasher from "./infra/auth/ScryptPasswordHasher";
import SystemClock from "./infra/clock/SystemClock";
import AuthController from "./infra/controller/AuthController";
import GoalsController from "./infra/controller/GoalsController";
import ItemController from "./infra/controller/ItemController";
import MealController from "./infra/controller/MealController";
import MealTypeController from "./infra/controller/MealTypeController";
import RecipeController from "./infra/controller/RecipeController";
import DatabaseConnection from "./infra/database/DatabaseConnection";
import HttpServer, { ExpressAdapter } from "./infra/http/HttpServer";
import RequestAuthenticator from "./infra/http/RequestAuthenticator";
import SessionCookie from "./infra/http/SessionCookie";
import ItemRepositoryDatabase from "./infra/repositoryDatabase/item/ItemRepositoryDatabase";
import MealRepositoryDatabase from "./infra/repositoryDatabase/meal/MealRepositoryDatabase";
import MealTypeRepositoryDatabase from "./infra/repositoryDatabase/mealType/MealTypeRepositoryDatabase";
import RecipeRepositoryDatabase from "./infra/repositoryDatabase/recipe/RecipeRepositoryDatabase";
import SessionRepositoryDatabase from "./infra/repositoryDatabase/session/SessionRepositoryDatabase";
import UserRepositoryDatabase from "./infra/repositoryDatabase/user/UserRepositoryDatabase";
import UserGoalsRepositoryDatabase from "./infra/repositoryDatabase/userGoals/UserGoalsRepositoryDatabase";

export type AppOptions = {
  corsOrigin?: string;
  secureCookies?: boolean;
};

export function buildApp(
  connection: DatabaseConnection,
  { corsOrigin, secureCookies = false }: AppOptions = {},
): HttpServer {
  const httpServer = new ExpressAdapter(corsOrigin);
  const itemRepository = new ItemRepositoryDatabase(connection);
  const mealRepository = new MealRepositoryDatabase(connection);
  const mealTypeRepository = new MealTypeRepositoryDatabase(connection);
  const recipeRepository = new RecipeRepositoryDatabase(connection);
  const userRepository = new UserRepositoryDatabase(connection);
  const sessionRepository = new SessionRepositoryDatabase(connection);
  const userGoalsRepository = new UserGoalsRepositoryDatabase(connection);
  const clock = new SystemClock();
  const passwordHasher = new ScryptPasswordHasher();
  const sessionTokens = new CryptoSessionTokens();
  const sessionStarter = new SessionStarter(sessionRepository, sessionTokens, clock);
  const sessionCookie = new SessionCookie(secureCookies);
  const authenticator = new RequestAuthenticator(
    new AuthenticateUseCase(sessionRepository, sessionTokens, clock),
    sessionCookie,
  );

  new AuthController(
    httpServer,
    new RegisterUserUseCase(userRepository, passwordHasher, sessionStarter, clock),
    new LoginUseCase(
      userRepository,
      passwordHasher,
      sessionStarter,
      new LoginAttemptsMemory(clock),
    ),
    new LogoutUseCase(sessionRepository, sessionTokens),
    authenticator,
    new GetCurrentUserUseCase(userRepository),
    sessionCookie,
  );

  new ItemController(
    httpServer,
    authenticator,
    new CreateItemUseCase(itemRepository, clock),
    new GetItemsUseCase(itemRepository),
    new GetItemUseCase(itemRepository),
    new UpdateItemUseCase(itemRepository),
    new DeleteItemUseCase(itemRepository),
    new GetMostUsedItemsUseCase(itemRepository),
  );

  new MealController(
    httpServer,
    authenticator,
    new CreateMealUseCase(
      mealRepository,
      itemRepository,
      mealTypeRepository,
      recipeRepository,
      clock,
    ),
    new GetMealsUseCase(mealRepository),
    new GetMealUseCase(mealRepository),
    new UpdateMealUseCase(mealRepository, itemRepository, mealTypeRepository, recipeRepository),
    new DeleteMealUseCase(mealRepository),
    new GetDailyTotalsUseCase(mealRepository),
    new GetDailyTotalsInRangeUseCase(mealRepository),
  );

  new MealTypeController(
    httpServer,
    authenticator,
    new GetMealTypesUseCase(mealTypeRepository),
    new CreateMealTypeUseCase(mealTypeRepository),
    new UpdateMealTypeUseCase(mealTypeRepository),
    new DeleteMealTypeUseCase(mealTypeRepository),
  );

  new RecipeController(
    httpServer,
    authenticator,
    new CreateRecipeUseCase(recipeRepository, itemRepository, clock),
    new GetRecipesUseCase(recipeRepository),
    new GetRecipeUseCase(recipeRepository),
    new UpdateRecipeUseCase(recipeRepository, itemRepository),
    new DeleteRecipeUseCase(recipeRepository),
  );

  new GoalsController(
    httpServer,
    authenticator,
    new GetUserGoalsUseCase(userGoalsRepository),
    new UpdateUserGoalsUseCase(userGoalsRepository),
  );

  return httpServer;
}
