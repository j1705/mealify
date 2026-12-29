import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { ToastProvider } from "../../src/components/ui/ToastProvider";
import MealDetailsPage from "../../src/pages/meals/MealDetailsPage";
import { getMeal } from "../../src/services/mealService";
import { createRecipe } from "../../src/services/recipeService";
import type { Meal, MealItem } from "../../src/types/Meal";
import { beansInMeal } from "../recipeFixtures";

vi.mock("../../src/services/mealService");
vi.mock("../../src/services/recipeService");

const nutrients = {
  calories: 100,
  macronutrients: { protein: 5, carbohydrate: 10, fat: 2 },
};
const bread: MealItem = {
  itemId: 1,
  name: "Bread",
  unit: "g",
  quantity: 50,
  fiber: 1,
  ...nutrients,
};
const cheese: MealItem = { ...bread, itemId: 2, name: "Cheese", quantity: 30.5 };

const breakfast: Meal = {
  id: 7,
  mealType: { id: 1, name: "Café da manhã" },
  description: null,
  date: "2026-12-28",
  createdAt: "2026-12-28T10:00:00Z",
  fiber: { amount: 2, itemsWithoutData: 0 },
  items: [bread, cheese],
  recipes: [beansInMeal],
  ...nutrients,
};

function renderDetails() {
  render(
    <MemoryRouter initialEntries={["/meals/7"]}>
      <ToastProvider>
        <Routes>
          <Route path="/meals/:mealId" element={<MealDetailsPage />} />
        </Routes>
      </ToastProvider>
    </MemoryRouter>,
  );
}

async function openDialog() {
  renderDetails();
  fireEvent.click(await screen.findByRole("button", { name: "Salvar como receita" }));
  return screen.getByRole("dialog", { name: "Salvar como receita" });
}

function type(label: RegExp, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

function save() {
  fireEvent.click(screen.getByRole("button", { name: "Salvar receita" }));
}

describe("saving a meal as a recipe", () => {
  beforeEach(() => {
    vi.mocked(getMeal).mockReset().mockResolvedValue(breakfast);
    vi.mocked(createRecipe).mockReset().mockResolvedValue();
  });

  test("offers only the loose items, all of them picked", async () => {
    const dialog = await openDialog();

    const items = within(dialog).getAllByRole("checkbox");
    expect(items).toHaveLength(2);
    expect(within(dialog).getByRole("checkbox", { name: "Bread" })).toBeChecked();
    expect(within(dialog).getByRole("checkbox", { name: "Cheese" })).toBeChecked();
    expect(dialog).toHaveTextContent("30.5 g");
    expect(within(dialog).queryByText("Beans")).not.toBeInTheDocument();
    expect(within(dialog).getByLabelText(/Rendimento/)).toHaveValue("1");
  });

  test("tells why the items of the recipes are left out only when there are some", async () => {
    const note = /Só aparecem os itens que ainda não estão em uma receita/;
    expect(await openDialog()).toHaveTextContent(note);
    cleanup();

    vi.mocked(getMeal).mockResolvedValue({ ...breakfast, recipes: [] });
    expect(await openDialog()).not.toHaveTextContent(note);
  });

  test("creates the recipe with the picked items, leaving the meal alone", async () => {
    const dialog = await openDialog();

    type(/Nome/, "Cheese snack");
    type(/Rendimento/, "2");
    fireEvent.click(within(dialog).getByRole("checkbox", { name: "Bread" }));
    save();

    expect(await screen.findByText("Receita criada com sucesso!")).toBeInTheDocument();
    expect(createRecipe).toHaveBeenCalledWith({
      name: "Cheese snack",
      servings: 2,
      items: [{ itemId: 2, quantity: 30.5 }],
    });
    expect(screen.queryByRole("dialog", { name: "Salvar como receita" })).not.toBeInTheDocument();
    expect(getMeal).toHaveBeenCalledTimes(1);
  });

  test("keeps the order of the meal when an item is picked again", async () => {
    const dialog = await openDialog();
    const breadBox = within(dialog).getByRole("checkbox", { name: "Bread" });

    type(/Nome/, "Sandwich");
    fireEvent.click(breadBox);
    fireEvent.click(breadBox);
    save();

    await waitFor(() => expect(createRecipe).toHaveBeenCalled());
    expect(vi.mocked(createRecipe).mock.calls[0]?.[0].items.map(({ itemId }) => itemId)).toEqual([
      1, 2,
    ]);
  });

  test("explains what is missing, saving nothing", async () => {
    const dialog = await openDialog();

    type(/Rendimento/, "0");
    within(dialog)
      .getAllByRole("checkbox")
      .forEach((checkbox) => fireEvent.click(checkbox));
    save();

    expect(await screen.findByText("Informe pelo menos 3 caracteres.")).toBeInTheDocument();
    expect(screen.getByText("Informe um rendimento maior que 0.")).toBeInTheDocument();
    expect(screen.getByText("Marque pelo menos um item.")).toBeInTheDocument();
    expect(createRecipe).not.toHaveBeenCalled();
  });

  test("shows why the recipe was refused, keeping what was filled in", async () => {
    vi.mocked(createRecipe).mockRejectedValue(new Error("Você já tem uma receita com esse nome."));
    const dialog = await openDialog();

    type(/Nome/, "Sandwich");
    fireEvent.click(within(dialog).getByRole("checkbox", { name: "Bread" }));
    save();

    expect(
      await within(dialog).findByText("Você já tem uma receita com esse nome."),
    ).toBeInTheDocument();
    expect(within(dialog).getByLabelText(/Nome/)).toHaveValue("Sandwich");
    expect(within(dialog).getByRole("checkbox", { name: "Bread" })).not.toBeChecked();
  });

  test("closes without saving when it is cancelled", async () => {
    const dialog = await openDialog();

    fireEvent.click(within(dialog).getByRole("button", { name: "Cancelar" }));

    expect(dialog).not.toBeInTheDocument();
    expect(createRecipe).not.toHaveBeenCalled();
  });

  test("is not offered for a meal without loose items", async () => {
    vi.mocked(getMeal).mockResolvedValue({ ...breakfast, items: [] });
    renderDetails();

    expect(await screen.findByRole("link", { name: "Editar" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Salvar como receita" })).not.toBeInTheDocument();
  });
});
