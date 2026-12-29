import ItemRepository from "../../src/application/repository/ItemRepository";
import RecipeRepository from "../../src/application/repository/RecipeRepository";
import Item from "../../src/domain/entity/Item";
import Recipe from "../../src/domain/entity/Recipe";
import RecipeItem from "../../src/domain/entity/RecipeItem";
import { RecipeAlreadyRegisteredError } from "../../src/domain/error/DomainError";

export type RecipeRepositoryHarness = {
  repository: RecipeRepository;
  itemRepository: ItemRepository;
  createUser(): Promise<number>;
  dispose(createdItemIds: number[]): Promise<void>;
};

const UNKNOWN_RECIPE_ID = 2_000_000_000;
const CREATED_AT = new Date("2026-12-28T12:00:00Z");
const FIRST_PAGE = { page: 1, limit: 20 };

export function describeRecipeRepositoryContract(
  createHarness: () => Promise<RecipeRepositoryHarness>,
) {
  describe("RecipeRepository contract", () => {
    let harness: RecipeRepositoryHarness;
    let repository: RecipeRepository;
    let bread: Item;
    let cheese: Item;
    let userId: number;
    const createdItemIds: number[] = [];
    const runTag = `Recipe${Date.now()}${Math.random().toString(36).slice(2, 6)}`;

    async function saveItem(name: string, fiber: number | null): Promise<Item> {
      const { itemId } = await harness.itemRepository.saveItem(
        Item.create(
          {
            name: `${runTag} ${name}`,
            unit: "g",
            calories: 300,
            carbohydrate: 50,
            protein: 8.5,
            fat: 3,
            fiber,
          },
          CREATED_AT,
        ),
      );
      createdItemIds.push(itemId);
      return (await harness.itemRepository.getItemById(itemId))!;
    }

    beforeAll(async () => {
      harness = await createHarness();
      repository = harness.repository;
      bread = await saveItem("Bread", 2.3);
      cheese = await saveItem("Cheese", null);
    });

    beforeEach(async () => {
      userId = await harness.createUser();
    });

    afterAll(async () => {
      await harness.dispose(createdItemIds);
    });

    const recipeNamed = (name: string, ownerId = userId) =>
      Recipe.create(
        {
          userId: ownerId,
          name,
          servings: 1.5,
          items: [RecipeItem.create(cheese, 30.5), RecipeItem.create(bread, 50)],
        },
        CREATED_AT,
      );

    async function save(name: string, ownerId = userId): Promise<Recipe> {
      const { recipeId } = await repository.saveRecipe(recipeNamed(name, ownerId));
      return (await repository.getRecipeById(ownerId, recipeId))!;
    }

    const contentOf = (recipe: Recipe | null) =>
      recipe?.getItems().map((item) => ({ id: item.getItemId(), quantity: item.getQuantity() }));

    const namesOf = async (search?: string) =>
      (await repository.getRecipes(userId, { ...FIRST_PAGE, search })).recipes.map((recipe) =>
        recipe.getName(),
      );

    test("Should save a recipe and read it back, with the items in the same order", async () => {
      const { recipeId } = await repository.saveRecipe(recipeNamed("Sandwich"));

      const recipe = await repository.getRecipeById(userId, recipeId);

      expect(recipe).toBeInstanceOf(Recipe);
      expect(recipe?.getId()).toBe(recipeId);
      expect(recipe?.getUserId()).toBe(userId);
      expect(recipe?.getName()).toBe("Sandwich");
      expect(recipe?.getServings()).toBe(1.5);
      expect(recipe?.getCreatedAt()).toEqual(CREATED_AT);
      expect(contentOf(recipe)).toEqual([
        { id: cheese.getId(), quantity: 30.5 },
        { id: bread.getId(), quantity: 50 },
      ]);
      expect(recipe?.getItems()[1]?.getName()).toBe(bread.getName());
      expect(recipe?.getItems()[1]?.getUnit()).toBe("g");
      expect(recipe?.getNutrientsPerServing()).toEqual(
        recipeNamed("Sandwich").getNutrientsPerServing(),
      );
    });

    test("Should calculate the nutrients with the current values of the items", async () => {
      const jam = await saveItem("Jam", null);
      const { recipeId } = await repository.saveRecipe(
        Recipe.create(
          { userId, name: "Toast", servings: 1, items: [RecipeItem.create(jam, 100)] },
          CREATED_AT,
        ),
      );

      await harness.itemRepository.updateItem(
        jam.update({
          name: jam.getName(),
          unit: "g",
          calories: 250,
          carbohydrate: 60,
          protein: 0,
          fat: 0,
        }),
      );

      const recipe = await repository.getRecipeById(userId, recipeId);
      expect(recipe?.getNutrientsPerServing().calories).toBe(250);
    });

    test("Should not find an unknown recipe nor one of another user", async () => {
      const othersRecipe = await save("Hidden", await harness.createUser());

      expect(await repository.getRecipeById(userId, UNKNOWN_RECIPE_ID)).toBeNull();
      expect(await repository.getRecipeById(userId, othersRecipe.getId()!)).toBeNull();
    });

    test.each(["feijão", "FEIJAO"])(
      "Should refuse to save a name the user already has, ignoring case and accents (%p)",
      async (name) => {
        await save("Feijão");

        await expect(repository.saveRecipe(recipeNamed(name))).rejects.toThrow(
          RecipeAlreadyRegisteredError,
        );
        expect(await namesOf()).toEqual(["Feijão"]);
      },
    );

    test("Should accept a name that another user already has", async () => {
      await save("Sandwich", await harness.createUser());

      expect((await save("Sandwich")).getName()).toBe("Sandwich");
    });

    test("Should list only the user's recipes by name, ignoring case and accents", async () => {
      await save("omelette");
      await save("Água de coco");
      await save("Bread pudding");
      await save("Hidden", await harness.createUser());

      expect(await namesOf()).toEqual(["Água de coco", "Bread pudding", "omelette"]);
    });

    test("Should list the items of each recipe", async () => {
      await save("Sandwich");
      await save("Toast");

      const { recipes } = await repository.getRecipes(userId, FIRST_PAGE);

      expect(recipes.map((recipe) => contentOf(recipe)?.length)).toEqual([2, 2]);
    });

    test("Should paginate, telling the total", async () => {
      for (const name of ["Recipe A", "Recipe B", "Recipe C"]) await save(name);

      const { recipes, total } = await repository.getRecipes(userId, { page: 2, limit: 2 });

      expect(recipes.map((recipe) => recipe.getName())).toEqual(["Recipe C"]);
      expect(total).toBe(3);
    });

    test("Should answer an empty page when the user has no recipes", async () => {
      expect(await repository.getRecipes(userId, FIRST_PAGE)).toEqual({ recipes: [], total: 0 });
    });

    test("Should search by every word of the name, ignoring case and accents", async () => {
      await save("Sanduíche de queijo");
      await save("Sanduíche de atum");

      expect(await namesOf("QUEIJO sanduiche")).toEqual(["Sanduíche de queijo"]);
      expect(await namesOf("%")).toEqual([]);
    });

    test("Should update the recipe, replacing its items", async () => {
      const recipe = await save("Sandwich");

      const { recipeId } = await repository.updateRecipe(
        recipe.update({
          name: "Toast",
          servings: 2,
          items: [RecipeItem.create(bread, 80)],
        }),
      );

      const updated = await repository.getRecipeById(userId, recipeId);
      expect(recipeId).toBe(recipe.getId());
      expect(updated?.getName()).toBe("Toast");
      expect(updated?.getServings()).toBe(2);
      expect(updated?.getCreatedAt()).toEqual(CREATED_AT);
      expect(contentOf(updated)).toEqual([{ id: bread.getId(), quantity: 80 }]);
    });

    test("Should accept the recipe's own name in another case", async () => {
      const recipe = await save("Sandwich");

      await repository.updateRecipe(
        recipe.update({ name: "SANDWICH", servings: 1, items: recipe.getItems() }),
      );

      expect(await namesOf()).toEqual(["SANDWICH"]);
    });

    test("Should refuse to update to the name of another recipe, changing nothing", async () => {
      await save("Feijão");
      const recipe = await save("Sandwich");

      await expect(
        repository.updateRecipe(
          recipe.update({
            name: "feijao",
            servings: 9,
            items: [RecipeItem.create(bread, 1)],
          }),
        ),
      ).rejects.toThrow(RecipeAlreadyRegisteredError);

      const unchanged = await repository.getRecipeById(userId, recipe.getId()!);
      expect(unchanged?.getServings()).toBe(1.5);
      expect(contentOf(unchanged)).toHaveLength(2);
    });

    test("Should delete the recipe, but not one of another user", async () => {
      const otherUserId = await harness.createUser();
      const recipe = await save("Sandwich");
      const othersRecipe = await save("Sandwich", otherUserId);

      await repository.deleteRecipe(userId, recipe.getId()!);
      await repository.deleteRecipe(userId, othersRecipe.getId()!);

      expect(await repository.getRecipeById(userId, recipe.getId()!)).toBeNull();
      expect(await repository.getRecipeById(otherUserId, othersRecipe.getId()!)).not.toBeNull();
    });
  });
}
