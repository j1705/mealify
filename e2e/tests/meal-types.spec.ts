import { expect, test } from "./fixtures";

test.describe("MealTypes", () => {
  test("renames a meal type in use, showing the new name in its meal, and deletes it once unused", async ({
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
    const mealTypeId = await data.createMealType("Lanchinho");
    const mealId = await data.createMeal({
      mealType: { id: mealTypeId },
      date: "2026-11-21",
      items: [{ itemId, quantity: 100 }],
    });

    await page.goto("/");
    await page.getByRole("link", { name: "Tipos de refeição" }).click();
    await expect(page).toHaveURL(/\/meal-types$/);
    const systemMealTypes = page.getByRole("region", { name: "Tipos do sistema" });
    await expect(systemMealTypes.getByRole("listitem")).toHaveCount(6);
    await expect(systemMealTypes.getByRole("button")).toHaveCount(0);

    const ownMealTypes = page.getByRole("region", { name: "Seus tipos" });
    await ownMealTypes.getByRole("button", { name: "Renomear Lanchinho" }).click();
    const newName = ownMealTypes.getByRole("textbox", { name: "Novo nome de Lanchinho" });
    await newName.fill("jantar");
    await newName.press("Enter");
    await expect(ownMealTypes.getByText("Já existe um tipo com esse nome.")).toBeVisible();
    await newName.fill("Pré-treino");
    await newName.press("Enter");
    await expect(newName).toBeHidden();
    await expect(ownMealTypes.getByRole("cell", { name: "Pré-treino", exact: true })).toBeVisible();

    await ownMealTypes.getByRole("button", { name: "Excluir Pré-treino" }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Excluir" }).click();
    await expect(page.getByText("Esse tipo é usado por refeições e não pode ser excluído.")).toBeVisible();
    await expect(ownMealTypes.getByRole("cell", { name: "Pré-treino", exact: true })).toBeVisible();

    await page.goto(`/meals/${mealId}`);
    await expect(page.getByRole("heading", { name: "Pré-treino" })).toBeVisible();

    await data.deleteMeal(mealId);
    await page.goto("/meal-types");
    await ownMealTypes.getByRole("button", { name: "Excluir Pré-treino" }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Excluir" }).click();
    await expect(page.getByText("Tipo excluído com sucesso.")).toBeVisible();
    await expect(ownMealTypes.getByText("Nenhum tipo personalizado")).toBeVisible();
  });
});
