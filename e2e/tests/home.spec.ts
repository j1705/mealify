import { expect, test } from "./fixtures";

function todayISODate() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

test.describe("Home", () => {
  test("takes the fiber goal as a minimum to reach", async ({ page, data }) => {
    const itemId = await data.createItem({
      name: `Beans ${data.suffix}`,
      unit: "g",
      calories: 76,
      protein: 4.8,
      carbohydrate: 13.6,
      fat: 0.5,
      fiber: 10,
    });
    await data.createMeal({ mealType: "Almoço", date: "2026-01-15", items: [{ itemId, quantity: 200 }] });

    await page.goto("/?date=2026-01-15");
    await page.getByRole("button", { name: "Definir metas" }).click();
    await page.getByRole("textbox", { name: "Fibras" }).fill("40");
    await page.getByRole("button", { name: "Salvar" }).click();
    await expect(page.getByText("50% de 40 g")).toBeVisible();

    await page.getByRole("button", { name: "Editar metas" }).click();
    await page.getByRole("textbox", { name: "Fibras" }).fill("15");
    await page.getByRole("button", { name: "Salvar" }).click();
    await expect(page.getByText("Meta atingida")).toBeVisible();
  });

  test("totals the fiber of the day, telling how many items have no data", async ({ page, data }) => {
    const beans = await data.createItem({
      name: `Beans ${data.suffix}`,
      unit: "g",
      calories: 76,
      protein: 4.8,
      carbohydrate: 13.6,
      fat: 0.5,
      fiber: 2,
    });
    const sauce = await data.createItem({
      name: `Sauce ${data.suffix}`,
      unit: "g",
      calories: 50,
      protein: 1,
      carbohydrate: 8,
      fat: 1,
    });
    const mealId = await data.createMeal({
      mealType: "Almoço",
      date: "2026-01-15",
      items: [
        { itemId: beans, quantity: 150 },
        { itemId: sauce, quantity: 100 },
      ],
    });

    await page.goto("/?date=2026-01-15");
    await expect(page.getByText("Fibras", { exact: true }).locator("..")).toHaveText("Fibras3g1 item sem informação");

    await page.goto(`/meals/${mealId}`);
    await expect(page.getByText("1 item sem informação")).toBeVisible();
    await expect(page.getByRole("row", { name: /Beans/ })).toContainText("3g");
    await expect(page.getByRole("row", { name: /Sauce/ })).toContainText("—");
  });

  test("summarizes today's meals, the recent ones and the most used items", async ({ page, data }) => {
    const rice = `Rice ${data.suffix}`;
    const riceId = await data.createItem({ name: rice, unit: "g", calories: 130, protein: 2.5, carbohydrate: 28, fat: 0.5 });
    await data.createMeal({ mealType: "Almoço", date: todayISODate(), items: [{ itemId: riceId, quantity: 200 }] });
    for (const mealType of ["Jantar", "Ceia"] as const) {
      await data.createMeal({ mealType, date: "2020-01-01", items: [{ itemId: riceId, quantity: 100 }] });
    }

    await page.goto("/");

    await expect(page.getByText("Total de calorias").locator("..")).toContainText("260kcal");
    await expect(page.getByText("Proteínas", { exact: true }).first().locator("..")).toContainText("5g");
    await expect(page.getByRole("button", { name: /Almoço/ })).toBeVisible();
    const mostUsed = page.locator("section").filter({ hasText: "Itens mais utilizados" });
    await expect(mostUsed.getByText(rice).locator("..")).toContainText("3x");
  });

  test("totals every meal of the day, beyond the 100 the API lists per page", async ({ page, data }) => {
    const oatsId = await data.createItem({ name: `Oats ${data.suffix}`, unit: "g", calories: 100, protein: 1, carbohydrate: 10, fat: 1 });
    const mealsToday = 101;
    await Promise.all(
      Array.from({ length: mealsToday }, () =>
        data.createMeal({ mealType: "Lanche da tarde", date: todayISODate(), items: [{ itemId: oatsId, quantity: 100 }] }),
      ),
    );

    await page.goto("/");

    await expect(page.getByText("Total de calorias").locator("..")).toContainText(`${mealsToday * 100}kcal`);
    await expect(page.getByText("Proteínas", { exact: true }).first().locator("..")).toContainText(`${mealsToday}g`);
  });

  test("sets the daily goals and measures the day against them", async ({ page, data }) => {
    const riceId = await data.createItem({ name: `Rice ${data.suffix}`, unit: "g", calories: 130, protein: 2.5, carbohydrate: 28, fat: 0.5 });
    await data.createMeal({ mealType: "Almoço", date: todayISODate(), items: [{ itemId: riceId, quantity: 200 }] });

    await page.goto("/");
    await expect(page.getByText("Sem meta")).toHaveCount(5);
    await page.getByRole("button", { name: "Definir metas" }).click();
    const dialog = page.getByRole("dialog", { name: "Metas diárias" });
    await dialog.getByRole("textbox", { name: "Calorias" }).fill("2000");
    await dialog.getByRole("textbox", { name: "Proteínas" }).fill("100");
    await dialog.getByRole("textbox", { name: "Carboidratos" }).fill("50");
    await dialog.getByRole("textbox", { name: "Gorduras" }).fill("70,5");
    await expect(dialog.getByRole("status")).toHaveText("As metas de macros somam 1235 kcal, longe da meta de 2000 kcal.");
    await dialog.getByRole("button", { name: "Salvar" }).click();

    await expect(page.getByText("Metas salvas!")).toBeVisible();
    await expect(dialog).toBeHidden();
    await expect(page.getByText("13% de 2000 kcal")).toBeVisible();
    await expect(page.getByText("5% de 100 g")).toBeVisible();
    await expect(page.getByText("6 g acima da meta")).toBeVisible();
    await expect(page.getByText("1% de 70.5 g")).toBeVisible();
    await expect(page.getByRole("button", { name: "hoje: 260 kcal, 13% da meta" })).toBeVisible();

    await page.reload();
    await expect(page.getByText("13% de 2000 kcal")).toBeVisible();
    await page.getByRole("button", { name: "Editar metas" }).click();
    await expect(dialog.getByRole("textbox", { name: "Gorduras" })).toHaveValue("70.5");
  });

  test.describe("on another day", () => {
    const THURSDAY = new Date(2026, 10, 19, 12, 0);

    test("sums up a day chosen in the week, opens its meals and goes back to today", async ({ page, data }) => {
      const rice = `Rice ${data.suffix}`;
      const riceId = await data.createItem({ name: rice, unit: "g", calories: 130, protein: 2.5, carbohydrate: 28, fat: 0.5 });
      await data.createMeal({ mealType: "Almoço", date: "2026-11-19", items: [{ itemId: riceId, quantity: 200 }] });
      const dinnerId = await data.createMeal({
        mealType: "Jantar",
        description: `Late dinner ${data.suffix}`,
        date: "2026-11-17",
        items: [{ itemId: riceId, quantity: 100 }],
      });
      await page.clock.setFixedTime(THURSDAY);

      await page.goto("/");
      const week = page.getByRole("group", { name: "Dias da semana" });
      await expect(week.getByRole("button", { name: "hoje: 260 kcal" })).toHaveAttribute("aria-pressed", "true");
      await expect(week.getByRole("button", { name: "segunda-feira, 16 de novembro: sem registro" })).toBeVisible();

      await week.getByRole("button", { name: "terça-feira, 17 de novembro: 130 kcal" }).click();
      await expect(page).toHaveURL(/\/\?date=2026-11-17$/);
      await expect(page.getByText("Resumo de terça-feira, 17 de novembro")).toBeVisible();
      await expect(page.getByText("Calorias no dia").locator("..")).toContainText("130kcal");
      await expect(page.getByRole("heading", { name: "Refeições de 17/11" })).toBeVisible();

      await page.getByRole("button", { name: /Jantar/ }).click();
      const dinner = page.getByRole("listitem").filter({ has: page.getByRole("button", { name: /Jantar/ }) });
      await expect(dinner.getByText(rice)).toBeVisible();
      await page.getByRole("link", { name: "Ver detalhes" }).click();
      await expect(page).toHaveURL(new RegExp(`/meals/${dinnerId}$`));

      await page.goBack();
      await expect(page.getByRole("heading", { name: "Refeições de 17/11" })).toBeVisible();
      await page.getByRole("button", { name: "Voltar para hoje" }).click();
      await expect(page.getByRole("heading", { name: "Refeições de hoje" })).toBeVisible();
      await expect(page.getByText("Total de calorias").locator("..")).toContainText("260kcal");
    });

    test("goes back in the browser to the day seen before", async ({ page }) => {
      await page.clock.setFixedTime(THURSDAY);

      await page.goto("/");
      await page.getByRole("button", { name: /^terça-feira, 17 de novembro/ }).click();
      await expect(page.getByRole("heading", { name: "Refeições de 17/11" })).toBeVisible();

      await page.goBack();
      await expect(page.getByRole("heading", { name: "Refeições de hoje" })).toBeVisible();
    });

    test("registers a meal on a past day without any", async ({ page }) => {
      await page.clock.setFixedTime(THURSDAY);

      await page.goto("/?date=2026-11-10");
      await expect(page.getByText("Nenhuma refeição neste dia", { exact: true }).last()).toBeVisible();
      await page.getByRole("link", { name: "Registrar refeição neste dia" }).click();

      await expect(page).toHaveURL(/\/meals\/new\?date=2026-11-10$/);
      await expect(page.getByLabel(/Data/)).toHaveValue("2026-11-10");
    });
  });
});
