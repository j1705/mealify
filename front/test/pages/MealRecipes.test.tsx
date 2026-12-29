import { fireEvent, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import MealCreatePage from "../../src/pages/meals/MealCreatePage";
import { getItem, listItems } from "../../src/services/itemService";
import { createMeal } from "../../src/services/mealService";
import { listMealTypes } from "../../src/services/mealTypeService";
import { listRecipes } from "../../src/services/recipeService";
import type { Item } from "../../src/types/Item";
import type { Recipe } from "../../src/types/Recipe";
import { visibleMealTypes } from "../mealTypeFixtures";
import { beanPot, pageOf } from "../recipeFixtures";
import { renderWithProviders } from "../renderWithProviders";

vi.mock("../../src/services/mealService");
vi.mock("../../src/services/itemService");
vi.mock("../../src/services/mealTypeService");
vi.mock("../../src/services/recipeService");

const nutrients = { macronutrients: { protein: 10, carbohydrate: 20, fat: 5 }, fiber: 2 };
const bread: Item = { id: 1, name: "Bread", unit: "g", calories: 300, ...nutrients };
const cheese: Item = { id: 2, name: "Cheese", unit: "g", calories: 400, ...nutrients };
const coffee: Item = { id: 3, name: "Coffee", unit: "ml", calories: 10, ...nutrients };
const items = [bread, cheese, coffee];

const sandwich: Recipe = {
  ...beanPot,
  id: 9,
  name: "Sandwich",
  servings: 1,
  perServing: { ...beanPot.perServing, calories: 270 },
  items: [
    { itemId: 1, name: "Bread", unit: "g", quantity: 50 },
    { itemId: 2, name: "Cheese", unit: "g", quantity: 30 },
  ],
};

async function openSearch() {
  const search = await screen.findByPlaceholderText("Buscar item ou receita...");
  fireEvent.focus(search);
  return search;
}

async function addSandwich() {
  await openSearch();
  fireEvent.click(await screen.findByRole("button", { name: /Sandwich/ }));
  await screen.findByRole("cell", { name: "270 kcal" });
}

function sandwichToggle() {
  return screen.getByRole("button", { name: /^Sandwich/ });
}

function type(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

function savedMeal() {
  return vi.mocked(createMeal).mock.calls[0]?.[0];
}

describe("recipes in the meal form", () => {
  beforeEach(() => {
    vi.mocked(createMeal).mockReset().mockResolvedValue();
    vi.mocked(listItems).mockResolvedValue(pageOf(coffee));
    vi.mocked(getItem).mockImplementation(async (id) => items.find((item) => item.id === id)!);
    vi.mocked(listMealTypes).mockResolvedValue(visibleMealTypes);
    vi.mocked(listRecipes).mockReset().mockResolvedValue(pageOf(sandwich));
    renderWithProviders(<MealCreatePage />);
  });

  test("offers the recipes above the items", async () => {
    await openSearch();

    const recipe = await screen.findByRole("button", { name: /Sandwich/ });
    expect(recipe).toHaveTextContent("270 kcal / porção");
    const item = screen.getByRole("button", { name: /Coffee/ });
    expect(recipe.compareDocumentPosition(item)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  test("tells when there are more recipes than the ones shown", async () => {
    vi.mocked(listRecipes).mockResolvedValue({
      data: [sandwich],
      pagination: { page: 1, limit: 5, total: 12, totalPages: 3 },
    });
    fireEvent.change(await openSearch(), { target: { value: "sand" } });

    expect(
      await screen.findByText("Mostrando 1 de 12 receitas. Digite mais para refinar a busca."),
    ).toBeInTheDocument();
  });

  test("keeps offering the items when the recipes cannot be loaded", async () => {
    vi.mocked(listRecipes).mockRejectedValue(new Error("Não foi possível carregar as receitas"));
    fireEvent.change(await openSearch(), { target: { value: "coffee" } });

    expect(await screen.findByRole("button", { name: /Coffee/ })).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.queryByRole("button", { name: /Sandwich/ })).not.toBeInTheDocument(),
    );
  });

  test("adds a recipe with one portion next to a loose item, saving both", async () => {
    await openSearch();
    fireEvent.click(await screen.findByRole("button", { name: /Coffee/ }));
    await addSandwich();

    expect(screen.getByLabelText("Porções de Sandwich")).toHaveValue("1");
    expect(screen.getByRole("group", { name: "Total da refeição" })).toHaveTextContent("280 kcal");
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() => expect(createMeal).toHaveBeenCalled());
    expect(savedMeal()).toMatchObject({
      items: [{ itemId: 3, quantity: 100 }],
      recipes: [
        {
          recipeId: 9,
          name: "Sandwich",
          portions: 1,
          customized: false,
          items: [
            { itemId: 1, quantity: 50 },
            { itemId: 2, quantity: 30 },
          ],
        },
      ],
    });
  });

  test("recalculates the recipe when the portions change", async () => {
    await addSandwich();

    type("Porções de Sandwich", "2");

    expect(screen.getByRole("cell", { name: "540 kcal" })).toBeInTheDocument();
    fireEvent.click(sandwichToggle());
    expect(screen.getByLabelText("Quantidade de Bread em Sandwich")).toHaveValue("100");
  });

  test("adjusts the items only in this meal", async () => {
    await addSandwich();
    expect(screen.queryByLabelText("Quantidade de Bread em Sandwich")).not.toBeInTheDocument();
    expect(screen.queryByText("ajustada")).not.toBeInTheDocument();

    fireEvent.click(sandwichToggle());
    expect(sandwichToggle()).toHaveAttribute("aria-expanded", "true");
    type("Quantidade de Bread em Sandwich", "60");
    fireEvent.click(screen.getByRole("button", { name: "Remover Cheese de Sandwich" }));

    expect(screen.getByText("ajustada")).toBeInTheDocument();
    expect(sandwichToggle()).toHaveTextContent("1 item");
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() => expect(createMeal).toHaveBeenCalled());
    expect(savedMeal()?.recipes[0]).toMatchObject({
      customized: true,
      items: [{ itemId: 1, quantity: 60 }],
    });
  });

  test("removes the recipe with its last item, or at once", async () => {
    await addSandwich();
    fireEvent.click(sandwichToggle());
    fireEvent.click(screen.getByRole("button", { name: "Remover Cheese de Sandwich" }));
    fireEvent.click(screen.getByRole("button", { name: "Remover Bread de Sandwich" }));
    expect(screen.getByText("Nenhum item adicionado")).toBeInTheDocument();

    await addSandwich();
    fireEvent.click(screen.getByRole("button", { name: "Remover Sandwich" }));
    expect(screen.getByText("Nenhum item adicionado")).toBeInTheDocument();
  });

  test("lets the same recipe in twice, each with its own portions", async () => {
    await addSandwich();
    await openSearch();
    fireEvent.click(await screen.findByRole("button", { name: /kcal \/ porção/ }));

    const portions = await screen.findAllByLabelText("Porções de Sandwich");
    expect(portions).toHaveLength(2);
    fireEvent.change(portions[1]!, { target: { value: "3" } });
    expect(portions[0]).toHaveValue("1");
  });

  test("explains invalid portions, saving nothing", async () => {
    await addSandwich();
    type("Porções de Sandwich", "0");
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(
      await screen.findByText("As porções de cada receita devem ser maiores que 0."),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Porções de Sandwich")).toHaveAttribute("aria-invalid", "true");
    expect(createMeal).not.toHaveBeenCalled();
  });

  test("opens the recipe to show the invalid quantity inside it", async () => {
    await addSandwich();
    fireEvent.click(sandwichToggle());
    type("Quantidade de Bread em Sandwich", "");
    fireEvent.click(sandwichToggle());
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(
      await screen.findByText("A quantidade de cada item deve ser maior que 0."),
    ).toBeInTheDocument();
    const quantity = screen.getByLabelText("Quantidade de Bread em Sandwich");
    expect(quantity).toHaveAttribute("aria-invalid", "true");
    expect(createMeal).not.toHaveBeenCalled();
  });

  test("asks for an item or a recipe when there is none", async () => {
    await openSearch();
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(await screen.findByText("Adicione pelo menos um item ou receita.")).toBeInTheDocument();
  });
});
