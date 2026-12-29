import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";

const bread = { unit: "g", calories: 300, protein: 8, carbohydrate: 58, fat: 3, fiber: 2 } as const;
const cheese = { unit: "g", calories: 330, protein: 22, carbohydrate: 3, fat: 25, fiber: 0 } as const;

async function addItem(page: Page, name: string, quantity: string) {
  await page.getByPlaceholder("Buscar item...").fill(name);
  await page.getByRole("button", { name }).click();
  await page.getByLabel(`Quantidade de ${name}`).fill(quantity);
}

test.describe("Recipes", () => {
  test("creates a recipe, showing the values of one serving", async ({ page, data }) => {
    const breadName = `Bread ${data.suffix}`;
    const cheeseName = `Cheese ${data.suffix}`;
    await data.createItem({ name: breadName, ...bread });
    await data.createItem({ name: cheeseName, ...cheese });

    await page.goto("/");
    await page.getByRole("link", { name: "Receitas" }).click();
    await expect(page.getByText("Nenhuma receita cadastrada")).toBeVisible();
    await page.getByRole("link", { name: "Nova receita" }).first().click();

    await page.getByLabel("Nome").fill("Sanduíche de queijo");
    await page.getByLabel("Rendimento").fill("2");
    await addItem(page, breadName, "100");
    await addItem(page, cheeseName, "60");

    const summary = page.getByRole("group", { name: "Por porção" });
    await expect(summary).toContainText("249 kcal");
    await expect(summary).toContainText("Receita inteira: 498 kcal");
    await page.getByRole("button", { name: "Salvar" }).click();

    await expect(page.getByText("Receita criada com sucesso!")).toBeVisible();
    await page.getByPlaceholder("Buscar receita...").fill("sanduiche");
    const row = page.locator("tbody tr");
    await expect(row).toHaveCount(1);
    await expect(row).toContainText("Rende 2 porções");
    await expect(row.getByRole("cell", { name: "249 kcal por porção" })).toBeVisible();
  });

  test("edits a recipe, starting from its saved items", async ({ page, data }) => {
    const breadName = `Bread ${data.suffix}`;
    const itemId = await data.createItem({ name: breadName, ...bread });
    await data.createRecipe({ name: "Toast", servings: 1, items: [{ itemId, quantity: 50 }] });

    await page.goto("/recipes");
    await page.getByRole("link", { name: "Editar Toast" }).click();
    const quantity = page.getByLabel(`Quantidade de ${breadName}`);
    await expect(quantity).toHaveValue("50");
    await quantity.fill("80,5");
    await page.getByLabel("Nome").fill("Big toast");
    await page.getByRole("button", { name: "Salvar" }).click();

    await expect(page.getByText("Receita atualizada com sucesso!")).toBeVisible();
    await page.getByRole("link", { name: "Editar Big toast" }).click();
    await expect(quantity).toHaveValue("80.5");
  });

  test("refuses a repeated name, keeping what was typed", async ({ page, data }) => {
    const breadName = `Bread ${data.suffix}`;
    const itemId = await data.createItem({ name: breadName, ...bread });
    await data.createRecipe({ name: "Pão na chapa", servings: 1, items: [{ itemId, quantity: 50 }] });

    await page.goto("/recipes/new");
    await page.getByLabel("Nome").fill("PAO NA CHAPA");
    await addItem(page, breadName, "50");
    await page.getByRole("button", { name: "Salvar" }).click();

    await expect(page.getByText("Você já tem uma receita com esse nome.")).toBeVisible();
    await expect(page.getByLabel("Nome")).toHaveValue("PAO NA CHAPA");
  });

  test("does not delete an item used in a recipe until the recipe is deleted", async ({ page, data }) => {
    const breadName = `Bread ${data.suffix}`;
    const itemId = await data.createItem({ name: breadName, ...bread });
    await data.createRecipe({ name: "Toast", servings: 1, items: [{ itemId, quantity: 50 }] });

    const deleteBread = async () => {
      await page.goto("/items");
      await page.getByPlaceholder("Buscar item...").fill(breadName);
      await page.getByRole("button", { name: `Excluir ${breadName}` }).click();
      await page.getByRole("alertdialog").getByRole("button", { name: "Excluir" }).click();
    };

    await deleteBread();
    await expect(page.getByText("Este item está em uso em uma receita e não pode ser excluído.")).toBeVisible();

    await page.goto("/recipes");
    await page.getByRole("button", { name: "Excluir Toast" }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Excluir" }).click();
    await expect(page.getByText("Receita excluída com sucesso.")).toBeVisible();

    await deleteBread();
    await expect(page.getByText("Item excluído com sucesso.")).toBeVisible();
  });
});
