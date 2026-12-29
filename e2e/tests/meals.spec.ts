import { API_URL, APP_URL } from "../env";
import { expect, PASSWORD, test, uniqueEmail, USER_NAME } from "./fixtures";

test.describe("Meals", () => {
  test("creates a meal picking its meal type, fixing an invalid quantity", async ({ page, data }) => {
    const pepper = `Jalapeño ${data.suffix}`;
    const egg = `Egg ${data.suffix}`;
    await data.createItem({ name: pepper, unit: "g", calories: 76, protein: 4.8, carbohydrate: 13.6, fat: 0.5 });
    await data.createItem({ name: egg, unit: "unit", calories: 72, protein: 6.3, carbohydrate: 0.4, fat: 4.8 });

    await page.goto("/meals/new");
    const dinner = page.getByRole("radio", { name: "Jantar" });
    await dinner.click();
    await expect(dinner).toHaveAttribute("aria-checked", "true");

    const search = page.getByPlaceholder("Buscar item ou receita...");
    await search.fill(`jalapeno ${data.suffix}`);
    await page.getByRole("button", { name: new RegExp(pepper) }).click();
    await search.fill(`egg ${data.suffix}`);
    await page.getByRole("button", { name: new RegExp(egg) }).click();

    const pepperQty = page.getByLabel(`Quantidade de ${pepper}`);
    const eggQty = page.getByLabel(`Quantidade de ${egg}`);
    await pepperQty.fill("0");
    await eggQty.fill("2");
    await page.getByRole("button", { name: "Salvar" }).click();

    const quantityError = page.getByText("A quantidade de cada item deve ser maior que 0.");
    await expect(quantityError).toBeVisible();
    await expect(pepperQty).toHaveAttribute("aria-invalid", "true");
    await expect(eggQty).toHaveAttribute("aria-invalid", "false");
    await expect(page).toHaveURL(/\/meals\/new$/);

    await pepperQty.fill("150");
    await expect(quantityError).toBeHidden();
    await page.getByRole("button", { name: "Salvar" }).click();

    await expect(page.getByText("Refeição criada com sucesso!")).toBeVisible();
    await expect(page).toHaveURL(/\/meals$/);

    await page.getByRole("link", { name: "Jantar", exact: true }).click();
    await expect(page).toHaveURL(/\/meals\/\d+$/);
    await expect(page.getByRole("heading", { name: "Jantar" })).toBeVisible();
    await expect(page.getByText("Calorias totais").locator("..")).toContainText(String((150 / 100) * 76 + 2 * 72));

    const [saved] = await data.listOwnMeals();
    const meal = await (await data.getMeal(saved!.id)).json();
    expect(meal.mealType.name).toBe("Jantar");
    expect(meal.items).toEqual([
      expect.objectContaining({ name: pepper, quantity: 150 }),
      expect.objectContaining({ name: egg, quantity: 2 }),
    ]);
  });

  test("creates a meal without touching the meal type, using the one of the current time", async ({ page, data }) => {
    const rice = `Rice ${data.suffix}`;
    await data.createItem({ name: rice, unit: "g", calories: 128, protein: 2.5, carbohydrate: 28.1, fat: 0.2 });
    await page.clock.setFixedTime(new Date(2026, 10, 21, 12, 30));

    await page.goto("/meals/new");
    await expect(page.getByRole("radio", { name: "Almoço" })).toHaveAttribute("aria-checked", "true");
    await page.getByPlaceholder("Buscar item ou receita...").fill(rice);
    await page.getByRole("button", { name: new RegExp(rice) }).click();
    await page.getByRole("button", { name: "Salvar" }).click();

    await expect(page.getByText("Refeição criada com sucesso!")).toBeVisible();
    const [saved] = await data.listOwnMeals();
    expect(saved?.mealType.name).toBe("Almoço");
  });

  test("creates a new meal type in the meal form, refusing a system meal type name", async ({ page, data }) => {
    const rice = `Rice ${data.suffix}`;
    await data.createItem({ name: rice, unit: "g", calories: 128, protein: 2.5, carbohydrate: 28.1, fat: 0.2 });

    await page.goto("/meals/new");
    await page.getByRole("button", { name: "Novo tipo" }).click();
    const newMealType = page.getByRole("textbox", { name: "Nome do novo tipo" });
    await newMealType.fill("almoco");
    await newMealType.press("Enter");
    await expect(page.getByText("Já existe um tipo com esse nome.")).toBeVisible();

    await newMealType.fill("Pós-treino");
    await newMealType.press("Enter");
    const postWorkout = page.getByRole("radio", { name: "Pós-treino" });
    await expect(postWorkout).toHaveAttribute("aria-checked", "true");
    await expect(newMealType).toBeHidden();

    await page.getByPlaceholder("Buscar item ou receita...").fill(rice);
    await page.getByRole("button", { name: new RegExp(rice) }).click();
    await page.getByRole("button", { name: "Salvar" }).click();

    await expect(page.getByText("Refeição criada com sucesso!")).toBeVisible();
    await expect(page.getByRole("link", { name: "Pós-treino", exact: true })).toBeVisible();
    await page.goto("/meals/new");
    await expect(page.getByRole("radio", { name: "Pós-treino" })).toBeVisible();
  });

  test("edits and deletes a meal", async ({ page, data }) => {
    const rice = `Rice ${data.suffix}`;
    const riceId = await data.createItem({
      name: rice,
      unit: "g",
      calories: 128,
      protein: 2.5,
      carbohydrate: 28.1,
      fat: 0.2,
    });
    const description = "Light dinner after training";
    const mealId = await data.createMeal({
      mealType: "Jantar",
      description,
      date: "2026-01-15",
      items: [{ itemId: riceId, quantity: 100 }],
    });

    await page.goto("/meals");
    await expect(page.locator("tbody tr")).toContainText(description);
    await page.getByRole("link", { name: "Editar Jantar" }).click();
    await expect(page).toHaveURL(new RegExp(`/meals/${mealId}/edit$`));

    await expect(page.getByLabel("Descrição")).toHaveValue(description);
    await expect(page.getByRole("radio", { name: "Jantar" })).toHaveAttribute("aria-checked", "true");
    await page.getByRole("radio", { name: "Ceia" }).click();
    await page.getByLabel(`Quantidade de ${rice}`).fill("200");
    await page.getByRole("button", { name: "Salvar" }).click();

    await expect(page.getByText("Refeição atualizada com sucesso!")).toBeVisible();
    await expect(page).toHaveURL(/\/meals$/);

    const row = page.locator("tbody tr");
    await expect(row).toHaveCount(1);
    await expect(row).toContainText("Ceia");
    await expect(row).toContainText(String((200 / 100) * 128));
    expect(await (await data.getMeal(mealId)).json()).toMatchObject({ mealType: { name: "Ceia" }, description });

    await page.getByRole("button", { name: "Excluir Ceia" }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Excluir" }).click();

    await expect(page.getByText("Refeição excluída com sucesso.")).toBeVisible();
    await expect(page.locator("tbody tr")).toHaveCount(0);
    expect((await data.getMeal(mealId)).status()).toBe(404);
  });

  test("opens a meal from the list with the keyboard", async ({ page, data }) => {
    const riceId = await data.createItem({ name: `Rice ${data.suffix}`, unit: "g", calories: 128, protein: 2.5, carbohydrate: 28.1, fat: 0.2 });
    const mealId = await data.createMeal({ mealType: "Café da manhã", date: "2026-01-15", items: [{ itemId: riceId, quantity: 100 }] });

    await page.goto("/meals");
    await page.getByRole("link", { name: "Café da manhã", exact: true }).focus();
    await page.keyboard.press("Enter");

    await expect(page).toHaveURL(new RegExp(`/meals/${mealId}$`));
    await expect(page.getByRole("heading", { name: "Café da manhã" })).toBeVisible();
  });

  test("shows meals as cards on a phone, opening one from anywhere on its card", async ({ page, data }) => {
    const riceId = await data.createItem({ name: `Rice ${data.suffix}`, unit: "g", calories: 128, protein: 2.5, carbohydrate: 28.1, fat: 0.2 });
    const description = `Card lunch ${data.suffix}`;
    const mealId = await data.createMeal({ mealType: "Almoço", description, date: "2026-02-11", items: [{ itemId: riceId, quantity: 100 }] });

    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/meals?date=2026-02-11");
    const row = page.locator("tbody tr", { hasText: description });
    await expect(page.locator("thead")).toBeHidden();
    await expect(row.getByRole("rowheader", { name: /Almoço/ })).toBeVisible();
    await expect(row).toContainText("1 item");

    await row.getByText("1 item").click({ force: true });
    await expect(page).toHaveURL(new RegExp(`/meals/${mealId}$`));

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goBack();
    await expect(page.getByRole("columnheader", { name: "Kcal" })).toBeVisible();
    await row.getByRole("cell", { name: "Proteínas 2.5g" }).click({ force: true });
    await expect(page).toHaveURL(new RegExp(`/meals/${mealId}$`));
  });

  test("filters by meal type and paginates meals through the API, beyond the 100 most recent", async ({ page, data }) => {
    const riceId = await data.createItem({ name: `Rice ${data.suffix}`, unit: "g", calories: 128, protein: 2.5, carbohydrate: 28.1, fat: 0.2 });
    const oldest = `Oldest supper ${data.suffix}`;
    await data.createMeal({ mealType: "Ceia", description: oldest, date: "2020-01-01", items: [{ itemId: riceId, quantity: 100 }] });
    await Promise.all(
      Array.from({ length: 100 }, () =>
        data.createMeal({ mealType: "Almoço", date: "2026-01-15", items: [{ itemId: riceId, quantity: 100 }] }),
      ),
    );
    const rows = page.locator("tbody tr");
    const summary = page.getByText(/^Mostrando/);

    await page.goto("/meals");
    await expect(summary).toHaveText("Mostrando 1–8 de 101");
    await page.getByRole("button", { name: "Próxima página" }).click();
    await expect(summary).toHaveText("Mostrando 9–16 de 101");

    await page.getByLabel("Filtrar por tipo").selectOption({ label: "Ceia" });
    await expect(rows).toHaveCount(1);
    await expect(rows.first()).toContainText(oldest);
    await expect(summary).toHaveText("Mostrando 1–1 de 1");
  });

  test("lists the meals of the day in the address, and creates a meal on that day", async ({ page, data }) => {
    const riceId = await data.createItem({ name: `Rice ${data.suffix}`, unit: "g", calories: 128, protein: 2.5, carbohydrate: 28.1, fat: 0.2 });
    const onTheDay = `On the day ${data.suffix}`;
    const dayAfter = `Day after ${data.suffix}`;
    await data.createMeal({ mealType: "Almoço", description: onTheDay, date: "2026-03-10", items: [{ itemId: riceId, quantity: 100 }] });
    await data.createMeal({ mealType: "Jantar", description: dayAfter, date: "2026-03-11", items: [{ itemId: riceId, quantity: 100 }] });
    const rows = page.locator("tbody tr");

    await page.goto("/meals?date=2026-03-10");
    await expect(page.getByText("Dia 10/03/2026")).toBeVisible();
    await expect(rows).toHaveCount(1);
    await expect(rows.first()).toContainText(onTheDay);

    await page.getByRole("button", { name: "Remover filtro do dia" }).click();
    await expect(page).toHaveURL(/\/meals$/);
    await expect(rows).toHaveCount(2);

    await page.goto("/meals/new?date=2026-03-10");
    await expect(page.getByLabel(/Data/)).toHaveValue("2026-03-10");
  });

  test("finds an item beyond the 100 most recent in the select", async ({ page, data }) => {
    const target = `Tapioca ${data.suffix}`;
    await data.createItem({ name: target, unit: "g", calories: 240, protein: 0, carbohydrate: 60, fat: 0 });
    const apiMaxPageSize = 100;
    await Promise.all(
      Array.from({ length: apiMaxPageSize }, (_, i) =>
        data.createItem({ name: `Filler ${i} ${data.suffix}`, unit: "g", calories: 1, protein: 0, carbohydrate: 0, fat: 0 }),
      ),
    );

    await page.goto("/meals/new");
    await page.getByPlaceholder("Buscar item ou receita...").fill(data.suffix);
    const moreResults = page.getByText("Mostrando 20 de 101 itens. Digite mais para refinar a busca.");
    await expect(moreResults).toBeVisible();
    await page.getByPlaceholder("Buscar item ou receita...").fill(`tapioca ${data.suffix}`);
    await expect(moreResults).toBeHidden();
    await page.getByRole("button", { name: new RegExp(target) }).click();

    await expect(page.getByLabel(`Quantidade de ${target}`)).toHaveValue("100");
    await expect(page.getByText("Total da refeição").locator("..")).toContainText("240 kcal");
  });

  test("finds an item by words that are apart in its name", async ({ page, data }) => {
    const cookedRice = `Arroz, tipo 1, cozido ${data.suffix}`;
    const rawRice = `Arroz, tipo 1, cru ${data.suffix}`;
    await data.createItem({ name: cookedRice, unit: "g", calories: 128, protein: 2.5, carbohydrate: 28.1, fat: 0.2 });
    await data.createItem({ name: rawRice, unit: "g", calories: 358, protein: 7.2, carbohydrate: 78.8, fat: 0.3 });

    await page.goto("/meals/new");
    await page.getByPlaceholder("Buscar item ou receita...").fill(`arroz cozido ${data.suffix}`);
    await expect(page.getByRole("button", { name: rawRice })).toHaveCount(0);
    await page.getByRole("button", { name: cookedRice }).click();

    await expect(page.getByLabel(`Quantidade de ${cookedRice}`)).toHaveValue("100");
  });

  test("registers a missing item inside the meal, keeping what was filled in", async ({ page, data }) => {
    const name = `Tapioca ${data.suffix}`;
    await page.goto("/meals/new?date=2026-03-10");
    await page.getByRole("radio", { name: "Ceia" }).click();
    await page.getByLabel("Descrição").fill(`Snack ${data.suffix}`);

    const search = page.getByPlaceholder("Buscar item ou receita...");
    await search.fill(name);
    await page.getByRole("button", { name: `Cadastrar "${name}"` }).click();
    const dialog = page.getByRole("dialog", { name: "Novo item" });
    await expect(dialog.getByLabel("Nome")).toHaveValue(name);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(search).toBeFocused();
    await expect(search).toHaveValue(name);

    const register = page.getByRole("button", { name: `Cadastrar "${name}"` });
    await expect(page.getByText("Nenhum item encontrado.")).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(register).toBeFocused();
    await page.keyboard.press("Enter");
    await dialog.getByLabel("Calorias").fill("240");
    await dialog.getByLabel("Proteínas").fill("0");
    await dialog.getByLabel("Carboidratos").fill("60");
    await dialog.getByLabel("Gorduras").fill("0");
    await dialog.getByLabel("Gorduras").press("Enter");

    await expect(dialog).toBeHidden();
    const quantity = page.getByLabel(`Quantidade de ${name}`);
    await expect(quantity).toBeFocused();
    await expect(search).toHaveValue("");
    await expect(register).toBeHidden();
    await quantity.fill("50");
    await expect(page.getByText("Total da refeição").locator("..")).toContainText("120 kcal");
    await page.getByRole("button", { name: "Salvar" }).click();

    await expect(page.getByText("Refeição criada com sucesso!")).toBeVisible();
    const [meal] = await data.listOwnMeals();
    expect(meal.mealType.name).toBe("Ceia");
    expect(await data.findItemByName(name)).toMatchObject({ calories: 240 });
  });

  test("does not show a meal to another user", async ({ browser, data }) => {
    const itemId = await data.createItem({ name: `Private rice ${data.suffix}`, unit: "g", calories: 130, protein: 2.5, carbohydrate: 28, fat: 0.5 });
    const description = `Private lunch ${data.suffix}`;
    const mealId = await data.createMeal({ mealType: "Almoço", description, date: "2026-03-10", items: [{ itemId, quantity: 100 }] });
    const otherUser = await browser.newContext({ baseURL: APP_URL, locale: "pt-BR" });
    const registration = await otherUser.request.post(`${API_URL}/auth/register`, { data: { name: USER_NAME, email: uniqueEmail(), password: PASSWORD } });
    expect(registration.status()).toBe(201);
    const page = await otherUser.newPage();

    await page.goto(`/meals/${mealId}`);
    await expect(page.getByText("Refeição não encontrada.")).toBeVisible();

    await page.goto("/meals");
    await expect(page.getByRole("heading", { name: "Refeições" })).toBeVisible();
    await expect(page.getByText(description)).toHaveCount(0);
    await otherUser.close();
  });
});
