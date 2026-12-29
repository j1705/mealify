import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import RecipesPage from "../../src/pages/recipes/RecipesPage";
import { deleteRecipe, listRecipes } from "../../src/services/recipeService";
import { beanPot, pageOf } from "../recipeFixtures";
import { renderWithProviders } from "../renderWithProviders";

vi.mock("../../src/services/recipeService");

describe("RecipesPage", () => {
  beforeEach(() => {
    vi.mocked(listRecipes).mockReset().mockResolvedValue(pageOf(beanPot));
    vi.mocked(deleteRecipe).mockReset().mockResolvedValue();
  });

  test("lists the recipes", async () => {
    renderWithProviders(<RecipesPage />);

    expect(await screen.findByRole("rowheader", { name: /Bean pot/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Nova receita" })).toHaveAttribute(
      "href",
      "/recipes/new",
    );
  });

  test("invites to create the first recipe", async () => {
    vi.mocked(listRecipes).mockResolvedValue(pageOf());
    renderWithProviders(<RecipesPage />);

    expect(await screen.findByText("Nenhuma receita cadastrada")).toBeInTheDocument();
    expect(screen.queryByPlaceholderText("Buscar receita...")).not.toBeInTheDocument();
  });

  test("searches by name, offering to clear a search that finds nothing", async () => {
    renderWithProviders(<RecipesPage />);
    const search = await screen.findByPlaceholderText("Buscar receita...");
    vi.mocked(listRecipes).mockResolvedValue(pageOf());

    fireEvent.change(search, { target: { value: "pizza" } });

    expect(await screen.findByText("Nenhuma receita encontrada")).toBeInTheDocument();
    expect(listRecipes).toHaveBeenLastCalledWith(
      { search: "pizza", page: 1, limit: 8 },
      expect.any(AbortSignal),
    );
    fireEvent.click(screen.getByRole("button", { name: "Limpar busca" }));
    expect(search).toHaveValue("");
  });

  test("deletes a recipe after the confirmation, loading the list again", async () => {
    renderWithProviders(<RecipesPage />);

    fireEvent.click(await screen.findByRole("button", { name: "Excluir Bean pot" }));
    const dialog = screen.getByRole("alertdialog", { name: 'Excluir "Bean pot"?' });
    expect(deleteRecipe).not.toHaveBeenCalled();
    vi.mocked(listRecipes).mockResolvedValue(pageOf());
    fireEvent.click(within(dialog).getByRole("button", { name: "Excluir" }));

    expect(await screen.findByText("Receita excluída com sucesso.")).toBeInTheDocument();
    expect(deleteRecipe).toHaveBeenCalledWith(7);
    await waitFor(() => expect(screen.queryByRole("rowheader")).not.toBeInTheDocument());
  });

  test("tells when the list cannot be loaded", async () => {
    vi.mocked(listRecipes).mockRejectedValue(new Error("Não foi possível carregar as receitas"));
    renderWithProviders(<RecipesPage />);

    expect(await screen.findByText("Não foi possível carregar as receitas")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tentar novamente" })).toBeInTheDocument();
  });
});
