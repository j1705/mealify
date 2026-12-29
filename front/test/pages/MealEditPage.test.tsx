import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { ToastProvider } from "../../src/components/ui/ToastProvider";
import MealEditPage from "../../src/pages/meals/MealEditPage";
import { getMeal, updateMeal } from "../../src/services/mealService";
import { getItem, listItems } from "../../src/services/itemService";
import { listMealTypes } from "../../src/services/mealTypeService";
import type { Meal } from "../../src/types/Meal";
import { visibleMealTypes } from "../mealTypeFixtures";
import { listRecipes } from "../../src/services/recipeService";
import { beansInMeal, pageOf } from "../recipeFixtures";

vi.mock("../../src/services/mealService");
vi.mock("../../src/services/itemService");
vi.mock("../../src/services/mealTypeService");
vi.mock("../../src/services/recipeService");

const macros = { protein: 2.5, carbohydrate: 28.1, fat: 0.2 };

const dinner: Meal = {
  id: 7,
  mealType: { id: 5, name: "Jantar" },
  description: "Light dinner after training",
  date: "2026-11-21",
  createdAt: "2026-11-21T20:00:00.000Z",
  calories: 128,
  macronutrients: macros,
  fiber: { amount: 1.6, itemsWithoutData: 0 },
  recipes: [],
  items: [
    {
      itemId: 3,
      quantity: 100,
      name: "Rice",
      unit: "g",
      calories: 128,
      macronutrients: macros,
      fiber: 1.6,
    },
  ],
};

function renderEditPage() {
  render(
    <MemoryRouter initialEntries={["/meals/7/edit"]}>
      <ToastProvider>
        <Routes>
          <Route path="/meals/:mealId/edit" element={<MealEditPage />} />
          <Route path="/meals" element={<p>Meals list</p>} />
        </Routes>
      </ToastProvider>
    </MemoryRouter>,
  );
}

describe("MealEditPage", () => {
  beforeEach(() => {
    vi.mocked(getMeal).mockResolvedValue(dinner);
    vi.mocked(getItem).mockResolvedValue({
      id: 3,
      name: "Rice",
      unit: "g",
      calories: 128,
      macronutrients: macros,
      fiber: 1.6,
    });
    vi.mocked(listItems).mockResolvedValue({
      data: [],
      pagination: { page: 1, limit: 8, total: 0, totalPages: 0 },
    });
    vi.mocked(updateMeal).mockResolvedValue();
    vi.mocked(listMealTypes).mockResolvedValue(visibleMealTypes);
    vi.mocked(listRecipes).mockResolvedValue(pageOf());
  });

  test("marks the saved meal type", async () => {
    renderEditPage();

    expect(await screen.findByRole("radio", { name: "Jantar" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  test("keeps the meal description when saving other changes", async () => {
    renderEditPage();

    const supper = await screen.findByRole("radio", { name: "Ceia" });
    expect(screen.getByLabelText(/Descrição/)).toHaveValue(dinner.description);
    fireEvent.click(supper);
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() => expect(screen.getByText("Meals list")).toBeInTheDocument());
    expect(updateMeal).toHaveBeenCalledWith(7, {
      mealTypeId: 6,
      description: dinner.description,
      date: dinner.date,
      items: [{ itemId: 3, quantity: 100 }],
      recipes: [],
    });
  });

  test("shows the saved quantity and saves one typed with a comma", async () => {
    renderEditPage();

    const quantity = await screen.findByRole("textbox", { name: "Quantidade de Rice" });
    expect(quantity).toHaveValue("100");
    fireEvent.change(quantity, { target: { value: "150,5" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() => expect(screen.getByText("Meals list")).toBeInTheDocument());
    expect(updateMeal).toHaveBeenCalledWith(
      7,
      expect.objectContaining({
        items: [{ itemId: 3, quantity: 150.5 }],
      }),
    );
  });

  test("saves the recipes of the meal back as they were", async () => {
    vi.mocked(getMeal).mockResolvedValue({ ...dinner, items: [], recipes: [beansInMeal] });
    renderEditPage();

    expect(await screen.findByLabelText("Porções de Bean pot")).toHaveValue("0.33");
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() => expect(screen.getByText("Meals list")).toBeInTheDocument());
    expect(updateMeal).toHaveBeenLastCalledWith(
      7,
      expect.objectContaining({
        items: [],
        recipes: [
          {
            recipeId: 7,
            name: "Bean pot",
            portions: 0.33,
            customized: true,
            items: [{ itemId: 3, quantity: 49.5 }],
          },
        ],
      }),
    );
  });

  test("ignores keystrokes beyond 2 decimal places in the quantity", async () => {
    renderEditPage();

    const quantity = await screen.findByRole("textbox", { name: "Quantidade de Rice" });
    fireEvent.change(quantity, { target: { value: "1.25" } });
    fireEvent.change(quantity, { target: { value: "1.255" } });

    expect(quantity).toHaveValue("1.25");
  });

  test.each(["", "12,"])("refuses to save the unfinished quantity %p", async (text) => {
    renderEditPage();

    const quantity = await screen.findByRole("textbox", { name: "Quantidade de Rice" });
    fireEvent.change(quantity, { target: { value: text } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(
      await screen.findByText("A quantidade de cada item deve ser maior que 0."),
    ).toBeInTheDocument();
    expect(quantity).toHaveAttribute("aria-invalid", "true");
    expect(updateMeal).not.toHaveBeenCalled();
  });
});
