import { expect, test } from "./fixtures";

test.describe("Tags", () => {
  test("renames a tag in use, showing the new name in its meal, and deletes it once unused", async ({
    page,
    data,
  }) => {
    const rice = `Rice ${data.suffix}`;
    const itemId = await data.createItem({
      name: rice,
      unit: "g",
      calories: 128,
      protein: 2.5,
      carbohydrate: 28.1,
      fat: 0.2,
    });
    const tagId = await data.createTag("Lanchinho");
    const mealId = await data.createMeal({
      tag: { id: tagId },
      date: "2026-11-21",
      items: [{ itemId, quantity: 100 }],
    });

    await page.goto("/");
    await page.getByRole("link", { name: "Tipos de refeição" }).click();
    await expect(page).toHaveURL(/\/meal-types$/);
    const systemTags = page.getByRole("region", { name: "Tipos do sistema" });
    await expect(systemTags.getByRole("listitem")).toHaveCount(6);
    await expect(systemTags.getByRole("button")).toHaveCount(0);

    const ownTags = page.getByRole("region", { name: "Seus tipos" });
    await ownTags.getByRole("button", { name: "Renomear Lanchinho" }).click();
    const newName = ownTags.getByRole("textbox", { name: "Novo nome de Lanchinho" });
    await newName.fill("jantar");
    await newName.press("Enter");
    await expect(ownTags.getByText("Já existe um tipo com esse nome.")).toBeVisible();
    await newName.fill("Pré-treino");
    await newName.press("Enter");
    await expect(newName).toBeHidden();
    await expect(ownTags.getByRole("cell", { name: "Pré-treino", exact: true })).toBeVisible();

    await ownTags.getByRole("button", { name: "Excluir Pré-treino" }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Excluir" }).click();
    await expect(page.getByText("Esse tipo é usado por refeições e não pode ser excluído.")).toBeVisible();
    await expect(ownTags.getByRole("cell", { name: "Pré-treino", exact: true })).toBeVisible();

    await page.goto(`/meals/${mealId}`);
    await expect(page.getByRole("heading", { name: "Pré-treino" })).toBeVisible();

    await data.deleteMeal(mealId);
    await page.goto("/meal-types");
    await ownTags.getByRole("button", { name: "Excluir Pré-treino" }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Excluir" }).click();
    await expect(page.getByText("Tipo excluído com sucesso.")).toBeVisible();
    await expect(ownTags.getByText("Nenhum tipo personalizado")).toBeVisible();
  });
});
