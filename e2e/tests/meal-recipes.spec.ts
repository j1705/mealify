import { expect, test } from "./fixtures";

test.describe("Recipes in a meal", () => {
  test("adds a recipe, adjusts it only in the meal and keeps it after the recipe is deleted", async ({ page, data }) => {
    const coffee = `Coffee ${data.suffix}`;
    const bread = `Bread ${data.suffix}`;
    const cheese = `Cheese ${data.suffix}`;
    const nutrients = { protein: 5, carbohydrate: 10, fat: 2, fiber: 1 };
    await data.createItem({ name: coffee, unit: "ml", calories: 10, ...nutrients });
    const breadId = await data.createItem({ name: bread, unit: "g", calories: 300, ...nutrients });
    const cheeseId = await data.createItem({ name: cheese, unit: "g", calories: 400, ...nutrients });
    const recipeId = await data.createRecipe({
      name: "Sanduíche",
      servings: 1,
      items: [
        { itemId: breadId, quantity: 50 },
        { itemId: cheeseId, quantity: 30 },
      ],
    });

    await page.goto("/meals/new");
    const search = page.getByPlaceholder("Buscar item ou receita...");
    await search.fill(coffee);
    await page.getByRole("button", { name: coffee }).click();
    await search.fill("sanduiche");
    await page.getByRole("button", { name: "270 kcal / porção" }).click();

    const total = page.getByRole("group", { name: "Total da refeição" });
    await expect(total).toContainText("280 kcal");
    await page.getByLabel("Porções de Sanduíche").fill("2");
    await expect(total).toContainText("550 kcal");
    await page.getByRole("button", { name: /^Sanduíche/ }).click();
    await page.getByRole("button", { name: `Remover ${cheese} de Sanduíche` }).click();
    await expect(page.getByText("ajustada")).toBeVisible();
    await expect(total).toContainText("310 kcal");
    await page.getByRole("button", { name: "Salvar" }).click();
    await expect(page.getByText("Refeição criada com sucesso!")).toBeVisible();

    const [meal] = await data.listOwnMeals();
    await data.deleteRecipe(recipeId);
    await page.goto(`/meals/${meal!.id}`);
    const row = page.getByRole("row", { name: /Sanduíche/ });
    await expect(row).toContainText("2 porções");
    await expect(row).toContainText("300 kcal");
    await row.getByRole("button", { name: /Sanduíche/ }).click();
    await expect(page.getByRole("row", { name: bread })).toContainText("100 g");
    await expect(page.getByText(cheese)).toHaveCount(0);

    await page.getByRole("link", { name: "Editar" }).click();
    await page.getByLabel("Porções de Sanduíche").fill("1");
    await expect(total).toContainText("160 kcal");
    await page.getByRole("button", { name: "Salvar" }).click();
    await expect(page.getByText("Refeição atualizada com sucesso!")).toBeVisible();

    const saved = await (await data.getMeal(meal!.id)).json();
    expect(saved.items).toHaveLength(1);
    expect(saved.recipes).toEqual([
      expect.objectContaining({
        recipeId: null,
        name: "Sanduíche",
        portions: 1,
        customized: true,
        items: [expect.objectContaining({ name: bread, quantity: 50 })],
      }),
    ]);
  });

  test("saves the items of a meal as a recipe and uses it in another meal", async ({ page, data }) => {
    const bread = `Bread ${data.suffix}`;
    const coffee = `Coffee ${data.suffix}`;
    const nutrients = { protein: 5, carbohydrate: 10, fat: 2, fiber: 1 };
    const breadId = await data.createItem({ name: bread, unit: "g", calories: 300, ...nutrients });
    const coffeeId = await data.createItem({ name: coffee, unit: "ml", calories: 10, ...nutrients });
    await data.createRecipe({ name: "Torrada", servings: 1, items: [{ itemId: breadId, quantity: 10 }] });

    const mealId = await data.createMeal({
      mealType: "Café da manhã",
      date: "2026-11-21",
      items: [
        { itemId: breadId, quantity: 50 },
        { itemId: coffeeId, quantity: 200 },
      ],
    });

    await page.goto(`/meals/${mealId}`);
    await page.getByRole("button", { name: "Salvar como receita" }).click();
    const dialog = page.getByRole("dialog", { name: "Salvar como receita" });
    await dialog.getByLabel("Nome").fill("torrada");
    await dialog.getByRole("checkbox", { name: coffee }).uncheck();
    await dialog.getByRole("button", { name: "Salvar receita" }).click();
    await expect(dialog.getByText("Você já tem uma receita com esse nome.")).toBeVisible();
    await expect(dialog.getByRole("checkbox", { name: coffee })).not.toBeChecked();

    await dialog.getByLabel("Nome").fill("Pão da manhã");
    await dialog.getByRole("button", { name: "Salvar receita" }).click();
    await expect(page.getByText("Receita criada com sucesso!")).toBeVisible();
    await expect(dialog).toBeHidden();

    await page.goto("/meals/new");
    await page.getByPlaceholder("Buscar item ou receita...").fill("manha");
    await page.getByRole("button", { name: /Pão da manhã/ }).click();
    await expect(page.getByRole("group", { name: "Total da refeição" })).toContainText("150 kcal");
    await page.getByRole("button", { name: "Salvar" }).click();
    await expect(page.getByText("Refeição criada com sucesso!")).toBeVisible();
  });
});
