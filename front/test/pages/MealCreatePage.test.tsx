import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import MealCreatePage from "../../src/pages/meals/MealCreatePage";
import { createItem, listItems } from "../../src/services/itemService";
import { createMeal } from "../../src/services/mealService";
import { createMealType, listMealTypes } from "../../src/services/mealTypeService";
import type { Item } from "../../src/types/Item";
import type { MealType } from "../../src/types/MealType";
import { renderWithProviders } from "../renderWithProviders";
import { listRecipes } from "../../src/services/recipeService";
import { pageOf } from "../recipeFixtures";
import { preWorkoutMealType, visibleMealTypes } from "../mealTypeFixtures";

vi.mock("../../src/services/mealService");
vi.mock("../../src/services/itemService");
vi.mock("../../src/services/mealTypeService");
vi.mock("../../src/services/recipeService");

const LUNCH_TIME = new Date(2026, 10, 21, 12, 30);

describe("MealCreatePage", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(LUNCH_TIME);
    vi.mocked(createMeal).mockReset().mockResolvedValue();
    vi.mocked(createItem).mockReset();
    vi.mocked(listItems).mockResolvedValue({
      data: [],
      pagination: { page: 1, limit: 8, total: 0, totalPages: 0 },
    });
    vi.mocked(listMealTypes).mockResolvedValue(visibleMealTypes);
    vi.mocked(listRecipes).mockResolvedValue(pageOf());
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test("starts on today", async () => {
    renderWithProviders(<MealCreatePage />, { route: "/meals/new" });

    expect(await screen.findByLabelText(/Data/)).toHaveValue("2026-11-21");
  });

  test("starts on the day in the address", async () => {
    renderWithProviders(<MealCreatePage />, { route: "/meals/new?date=2026-11-15" });

    expect(await screen.findByLabelText(/Data/)).toHaveValue("2026-11-15");
  });

  test.each(["2026-11-22", "2026-02-30"])(
    "starts on today when the day in the address is %s",
    async (date) => {
      renderWithProviders(<MealCreatePage />, { route: `/meals/new?date=${date}` });

      expect(await screen.findByLabelText(/Data/)).toHaveValue("2026-11-21");
    },
  );

  test("marks the meal type of the current time", async () => {
    renderWithProviders(<MealCreatePage />);

    expect(await screen.findByRole("radio", { name: "Almoço" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  test("keeps the meal type the user picks over the suggestion", async () => {
    renderWithProviders(<MealCreatePage />);

    fireEvent.click(await screen.findByRole("radio", { name: "Pré-treino" }));

    expect(screen.getByRole("radio", { name: "Pré-treino" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    expect(screen.getByRole("radio", { name: "Almoço" })).toHaveAttribute("aria-checked", "false");
  });

  test("creates a new meal type right in the form and picks it", async () => {
    const postWorkout = { id: 11, name: "Pós-treino", system: false, position: null };
    vi.mocked(createMealType).mockResolvedValue(postWorkout);
    renderWithProviders(<MealCreatePage />);

    fireEvent.click(await screen.findByRole("button", { name: "Novo tipo" }));
    const input = screen.getByRole("textbox", { name: "Nome do novo tipo" });
    fireEvent.change(input, { target: { value: "Pós-treino" } });
    fireEvent.keyDown(input, { key: "Enter" });

    const created = await screen.findByRole("radio", { name: "Pós-treino" });
    expect(createMealType).toHaveBeenCalledWith("Pós-treino");
    expect(created).toHaveAttribute("aria-checked", "true");
    await waitFor(() =>
      expect(screen.getByRole("radio", { name: "Almoço" })).toHaveAttribute(
        "aria-checked",
        "false",
      ),
    );
  });

  test("keeps what is typed elsewhere while the new meal type is being created", async () => {
    let answerCreation: (mealType: MealType) => void = () => {};
    vi.mocked(createMealType).mockReturnValue(new Promise((resolve) => (answerCreation = resolve)));
    renderWithProviders(<MealCreatePage />);

    fireEvent.click(await screen.findByRole("button", { name: "Novo tipo" }));
    const input = screen.getByRole("textbox", { name: "Nome do novo tipo" });
    fireEvent.change(input, { target: { value: "Pós-treino" } });
    fireEvent.keyDown(input, { key: "Enter" });
    fireEvent.change(screen.getByLabelText(/Descrição/), { target: { value: "Shake" } });
    answerCreation({ id: 11, name: "Pós-treino", system: false, position: null });

    expect(await screen.findByRole("radio", { name: "Pós-treino" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    expect(screen.getByLabelText(/Descrição/)).toHaveValue("Shake");
  });

  describe("registering a missing item", () => {
    const tapioca: Item = {
      id: 40,
      name: "Tapioca",
      unit: "g",
      calories: 240,
      macronutrients: { protein: 0, carbohydrate: 60, fat: 0 },
      fiber: null,
    };

    async function openNewItem(name: string) {
      const search = await screen.findByPlaceholderText("Buscar item ou receita...");
      fireEvent.focus(search);
      fireEvent.change(search, { target: { value: name } });
      fireEvent.click(await screen.findByRole("button", { name: `Cadastrar "${name}"` }));
      return screen.getByRole("dialog", { name: "Novo item" });
    }

    function fillAndCreate(dialog: HTMLElement) {
      const values = { Calorias: "240", Proteínas: "0", Carboidratos: "60", Gorduras: "0" };
      Object.entries(values).forEach(([label, value]) =>
        fireEvent.change(within(dialog).getByLabelText(new RegExp(label)), { target: { value } }),
      );
      fireEvent.click(within(dialog).getByRole("button", { name: "Criar e adicionar" }));
    }

    test("adds the new item to the meal, without saving the meal", async () => {
      vi.mocked(createItem).mockResolvedValue(tapioca);
      renderWithProviders(<MealCreatePage />);
      const description = await screen.findByLabelText(/Descrição/);
      fireEvent.change(description, { target: { value: "Breakfast" } });

      const dialog = await openNewItem("Tapioca");
      expect(within(dialog).getByLabelText(/Nome/)).toHaveValue("Tapioca");
      fillAndCreate(dialog);

      const quantity = await screen.findByLabelText("Quantidade de Tapioca");
      expect(quantity).toHaveValue("100");
      expect(quantity).toHaveFocus();
      expect(createItem).toHaveBeenCalledWith(
        expect.objectContaining({ name: "Tapioca", calories: 240, carbohydrate: 60 }),
      );
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(screen.getByPlaceholderText("Buscar item ou receita...")).toHaveValue("");
      expect(description).toHaveValue("Breakfast");
      expect(createMeal).not.toHaveBeenCalled();
      expect(screen.queryByText("Adicione pelo menos um item ou receita.")).not.toBeInTheDocument();
    });

    test("shows why the item was refused, keeping what was typed", async () => {
      vi.mocked(createItem).mockRejectedValue(new Error("Já existe um item com esse nome."));
      renderWithProviders(<MealCreatePage />);

      const dialog = await openNewItem("Tapioca");
      fillAndCreate(dialog);

      expect(
        await within(dialog).findByText("Já existe um item com esse nome."),
      ).toBeInTheDocument();
      expect(within(dialog).getByLabelText(/Calorias/)).toHaveValue("240");
    });

    test("goes back to the search when it is cancelled", async () => {
      renderWithProviders(<MealCreatePage />);

      const dialog = await openNewItem("Tapioca");
      fireEvent.click(within(dialog).getByRole("button", { name: "Cancelar" }));

      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(screen.getByPlaceholderText("Buscar item ou receita...")).toHaveValue("Tapioca");
    });
  });

  test("asks for a meal type when none is chosen", async () => {
    vi.mocked(listMealTypes).mockResolvedValue([preWorkoutMealType]);
    renderWithProviders(<MealCreatePage />);
    await screen.findByRole("radio", { name: "Pré-treino" });

    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(await screen.findByText("Selecione o tipo da refeição.")).toBeInTheDocument();
    expect(createMeal).not.toHaveBeenCalled();
  });
});
