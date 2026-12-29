import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { ToastProvider } from "../../src/components/ui/ToastProvider";
import RecipeCreatePage from "../../src/pages/recipes/RecipeCreatePage";
import RecipeEditPage from "../../src/pages/recipes/RecipeEditPage";
import { getItem, listItems } from "../../src/services/itemService";
import { createRecipe, getRecipe, updateRecipe } from "../../src/services/recipeService";
import { beanPot, beans, pageOf } from "../recipeFixtures";

vi.mock("../../src/services/itemService");
vi.mock("../../src/services/recipeService");

function renderAt(route: string) {
  render(
    <MemoryRouter initialEntries={[route]}>
      <ToastProvider>
        <Routes>
          <Route path="/recipes" element={<p>Recipes list</p>} />
          <Route path="/recipes/new" element={<RecipeCreatePage />} />
          <Route path="/recipes/:recipeId/edit" element={<RecipeEditPage />} />
        </Routes>
      </ToastProvider>
    </MemoryRouter>,
  );
}

function type(label: string | RegExp, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

async function addBeans() {
  fireEvent.focus(screen.getByPlaceholderText("Buscar item..."));
  fireEvent.click(await screen.findByRole("button", { name: /Beans/ }));
}

function save() {
  fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
}

beforeEach(() => {
  vi.mocked(listItems).mockResolvedValue(pageOf(beans));
  vi.mocked(getItem).mockResolvedValue(beans);
  vi.mocked(getRecipe).mockResolvedValue(beanPot);
  vi.mocked(createRecipe).mockReset().mockResolvedValue();
  vi.mocked(updateRecipe).mockReset().mockResolvedValue();
});

describe("RecipeCreatePage", () => {
  test("creates a recipe with its items and servings", async () => {
    renderAt("/recipes/new");

    type(/Nome/, "Bean pot");
    type(/Rendimento/, "8");
    await addBeans();
    type("Quantidade de Beans", "1200");
    save();

    expect(await screen.findByText("Recipes list")).toBeInTheDocument();
    expect(screen.getByText("Receita criada com sucesso!")).toBeInTheDocument();
    expect(createRecipe).toHaveBeenCalledWith({
      name: "Bean pot",
      servings: 8,
      items: [{ itemId: 3, quantity: 1200 }],
    });
  });

  test("shows the total of a serving, and of the whole recipe when it serves more", async () => {
    renderAt("/recipes/new");
    await addBeans();
    type("Quantidade de Beans", "1000");

    const summary = screen.getByRole("group", { name: "Por porção" });
    expect(within(summary).getByText("800 kcal")).toBeInTheDocument();
    expect(screen.queryByText(/Receita inteira/)).not.toBeInTheDocument();

    type(/Rendimento/, "8");

    expect(within(summary).getByText("100 kcal")).toBeInTheDocument();
    expect(within(summary).getByText("Receita inteira: 800 kcal")).toBeInTheDocument();
  });

  test("explains what is missing, saving nothing", async () => {
    renderAt("/recipes/new");

    type(/Rendimento/, "0");
    save();

    expect(await screen.findByText("Informe pelo menos 3 caracteres.")).toBeInTheDocument();
    expect(screen.getByText("Informe um rendimento maior que 0.")).toBeInTheDocument();
    expect(screen.getByText("Adicione pelo menos um item.")).toBeInTheDocument();
    expect(createRecipe).not.toHaveBeenCalled();
  });

  test("offers to register a missing item, telling it joins the recipe", async () => {
    vi.mocked(listItems).mockResolvedValue(pageOf());
    renderAt("/recipes/new");

    const search = screen.getByPlaceholderText("Buscar item...");
    fireEvent.focus(search);
    fireEvent.change(search, { target: { value: "Tapioca" } });
    fireEvent.click(await screen.findByRole("button", { name: 'Cadastrar "Tapioca"' }));

    const dialog = screen.getByRole("dialog", { name: "Novo item" });
    expect(dialog).toHaveTextContent("Depois de criado, ele entra nesta receita.");
  });

  test("shows why the recipe was refused, keeping what was typed", async () => {
    vi.mocked(createRecipe).mockRejectedValue(new Error("Você já tem uma receita com esse nome."));
    renderAt("/recipes/new");

    type(/Nome/, "Bean pot");
    await addBeans();
    save();

    expect(await screen.findByText("Você já tem uma receita com esse nome.")).toBeInTheDocument();
    expect(screen.getByLabelText(/Nome/)).toHaveValue("Bean pot");
  });
});

describe("RecipeEditPage", () => {
  test("starts from the saved recipe and saves the changes", async () => {
    renderAt("/recipes/7/edit");

    expect(await screen.findByLabelText(/Nome/)).toHaveValue("Bean pot");
    expect(screen.getByLabelText(/Rendimento/)).toHaveValue("8");
    expect(await screen.findByLabelText("Quantidade de Beans")).toHaveValue("1200");
    type(/Rendimento/, "6");
    save();

    expect(await screen.findByText("Recipes list")).toBeInTheDocument();
    expect(updateRecipe).toHaveBeenCalledWith(7, {
      name: "Bean pot",
      servings: 6,
      items: [{ itemId: 3, quantity: 1200 }],
    });
  });

  test("tells when the recipe cannot be loaded, offering to try again", async () => {
    vi.mocked(getRecipe).mockRejectedValueOnce(new Error("Receita não encontrada."));
    renderAt("/recipes/7/edit");

    expect(await screen.findByText("Receita não encontrada.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));

    expect(await screen.findByLabelText(/Nome/)).toHaveValue("Bean pot");
  });
});
