import { fireEvent, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { useGoals } from "../../src/hooks/useGoals";
import { useHomeSummary } from "../../src/hooks/useHomeSummary";
import { useWeekTotals } from "../../src/hooks/useWeekTotals";
import HomePage from "../../src/pages/HomePage";
import type { Meal } from "../../src/types/Meal";
import { renderWithAuth } from "../renderWithAuth";

vi.mock("../../src/hooks/useHomeSummary");
vi.mock("../../src/hooks/useWeekTotals");
vi.mock("../../src/hooks/useGoals");

const julio = { userId: 1, email: "julio@example.com", name: "Julio Calheiros" };
const TODAY = new Date(2026, 11, 19, 15, 30);

const lunch: Meal = {
  id: 7,
  mealType: { id: 3, name: "Almoço" },
  description: null,
  date: "2026-12-15",
  createdAt: "2026-12-15T12:00:00Z",
  calories: 450,
  macronutrients: { protein: 30, carbohydrate: 40, fat: 10 },
  fiber: { amount: 0, itemsWithoutData: 0 },
  items: [],
  recipes: [],
};

function summaryWith(overrides: Partial<ReturnType<typeof useHomeSummary>> = {}) {
  return {
    dayMealCount: 0,
    dayTotals: { calories: 0, protein: 0, carbohydrate: 0, fat: 0 },
    dayFiber: { amount: 0, itemsWithoutData: 0 },
    dayMeals: [],
    mostUsedItems: [],
    itemCount: 1,
    loading: false,
    error: null,
    ...overrides,
  };
}

const NO_GOALS = { calories: null, protein: null, carbohydrate: null, fat: null, fiber: null };

function goalsWith(overrides: Partial<ReturnType<typeof useGoals>> = {}) {
  return {
    goals: NO_GOALS,
    loading: false,
    error: null,
    saving: false,
    saveError: null,
    saveGoals: vi.fn().mockResolvedValue(true),
    clearSaveError: vi.fn(),
    ...overrides,
  };
}

function renderHome(route = "/") {
  return renderWithAuth(<HomePage />, {
    route,
    path: "/",
    auth: { status: "authenticated", user: julio },
  });
}

describe("HomePage", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(TODAY);
    vi.mocked(useHomeSummary).mockReturnValue(summaryWith());
    vi.mocked(useWeekTotals).mockReturnValue({ days: [], loading: false, error: null });
    vi.mocked(useGoals).mockReturnValue(goalsWith());
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test.each([
    [9, "Bom dia, Julio!"],
    [15, "Boa tarde, Julio!"],
    [21, "Boa noite, Julio!"],
  ])("greets the user by the first name at %i hours", (hour, title) => {
    vi.setSystemTime(new Date(2026, 11, 19, hour, 30));
    renderHome();

    expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
  });

  test("sums up today, in the week of today", () => {
    renderHome();

    expect(useHomeSummary).toHaveBeenLastCalledWith("2026-12-19");
    expect(useWeekTotals).toHaveBeenLastCalledWith("2026-12-14");
    expect(screen.getByText(/^Aqui está um resumo da sua alimentação de hoje/)).toBeInTheDocument();
    expect(screen.getByText("Total de calorias")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Refeições de hoje" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Ver no histórico/ })).toHaveAttribute(
      "href",
      "/meals?date=2026-12-19",
    );
  });

  test("sums up the day in the address", () => {
    vi.mocked(useHomeSummary).mockReturnValue(
      summaryWith({
        dayMealCount: 1,
        dayTotals: { calories: 450, protein: 30, carbohydrate: 40, fat: 10 },
        dayMeals: [lunch],
      }),
    );

    renderHome("/?date=2026-12-15");

    expect(useHomeSummary).toHaveBeenLastCalledWith("2026-12-15");
    expect(screen.getByText("Resumo de terça-feira, 15 de dezembro")).toBeInTheDocument();
    expect(screen.getByText("Calorias no dia")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Refeições de 15/12" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Almoço/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Ver no histórico/ })).toHaveAttribute(
      "href",
      "/meals?date=2026-12-15",
    );
    expect(screen.getByRole("link", { name: "Nova refeição" })).toHaveAttribute(
      "href",
      "/meals/new?date=2026-12-15",
    );
  });

  test("names yesterday", () => {
    renderHome("/?date=2026-12-18");

    expect(screen.getByText("Resumo de ontem · sexta-feira, 18 de dezembro")).toBeInTheDocument();
  });

  test("tells there is no meal on the day", () => {
    renderHome("/?date=2026-12-15");

    const mealsCard = screen.getByRole("heading", { name: "Refeições de 15/12" }).parentElement!
      .parentElement!;
    expect(within(mealsCard).getByText("Nenhuma refeição neste dia")).toBeInTheDocument();
    expect(screen.getByText("Sem dados para terça-feira, 15 de dezembro")).toBeInTheDocument();
  });

  test("sums up the day chosen in the week", () => {
    renderHome();

    fireEvent.click(screen.getByRole("button", { name: /^terça-feira, 15 de dezembro/ }));

    expect(useHomeSummary).toHaveBeenLastCalledWith("2026-12-15");
    expect(screen.getByRole("button", { name: "Voltar para hoje" })).toBeInTheDocument();
  });

  test("goes back to today", () => {
    renderHome("/?date=2026-12-15");

    fireEvent.click(screen.getByRole("button", { name: "Voltar para hoje" }));

    expect(useHomeSummary).toHaveBeenLastCalledWith("2026-12-19");
    expect(screen.queryByRole("button", { name: "Voltar para hoje" })).not.toBeInTheDocument();
  });

  test("shows another week keeping the chosen day", () => {
    renderHome();

    fireEvent.click(screen.getByRole("button", { name: "Semana anterior" }));

    expect(useWeekTotals).toHaveBeenLastCalledWith("2026-12-07");
    expect(useHomeSummary).toHaveBeenLastCalledWith("2026-12-19");
  });

  test("shows the week of a day chosen through the date field", () => {
    renderHome();

    fireEvent.change(screen.getByLabelText("Escolher uma data"), {
      target: { value: "2026-11-04" },
    });

    expect(useHomeSummary).toHaveBeenLastCalledWith("2026-11-04");
    expect(useWeekTotals).toHaveBeenLastCalledWith("2026-11-02");
  });

  test("tells when the week could not be loaded", () => {
    vi.mocked(useWeekTotals).mockReturnValue({ days: undefined, loading: false, error: "Falhou" });

    renderHome();

    expect(screen.getByText("Falhou")).toBeInTheDocument();
  });

  describe("daily goals", () => {
    const goals = { calories: 2000, protein: 130, carbohydrate: null, fat: 65, fiber: 30 };

    beforeEach(() => {
      vi.mocked(useHomeSummary).mockReturnValue(
        summaryWith({
          dayMealCount: 1,
          dayTotals: { calories: 742, protein: 64, carbohydrate: 84, fat: 17 },
        }),
      );
      vi.mocked(useWeekTotals).mockReturnValue({
        days: [
          {
            date: "2026-12-19",
            mealCount: 1,
            calories: 742,
            macronutrients: { protein: 64, carbohydrate: 84, fat: 17 },
            fiber: { amount: 0, itemsWithoutData: 0 },
          },
        ],
        loading: false,
        error: null,
      });
    });

    test("shows the progress of the day towards each goal", () => {
      vi.mocked(useGoals).mockReturnValue(goalsWith({ goals }));

      renderHome();

      expect(screen.getByText("37% de 2000 kcal")).toBeInTheDocument();
      expect(screen.getByText("49% de 130 g")).toBeInTheDocument();
      expect(screen.getByText("Sem meta")).toBeInTheDocument();
      expect(screen.getByText("26% de 65 g")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "hoje: 742 kcal, 37% da meta" })).toBeVisible();
      expect(screen.getByRole("button", { name: "Editar metas" })).toBeInTheDocument();
    });

    test("offers to set the goals while there is none", () => {
      renderHome();

      expect(screen.getByRole("button", { name: "Definir metas" })).toBeInTheDocument();
      expect(screen.getAllByText("Sem meta")).toHaveLength(5);
    });

    test("shows no progress while the goals load", () => {
      vi.mocked(useGoals).mockReturnValue(goalsWith({ loading: true }));

      renderHome();

      expect(screen.queryByText("Sem meta")).not.toBeInTheDocument();
    });

    test("tells when the goals could not be loaded", () => {
      vi.mocked(useGoals).mockReturnValue(
        goalsWith({ error: "Não foi possível carregar suas metas" }),
      );

      renderHome();

      expect(screen.getByText("Não foi possível carregar suas metas")).toBeInTheDocument();
    });

    test("edits the goals in a dialog, closing it once they are saved", async () => {
      const saveGoals = vi.fn().mockResolvedValue(true);
      vi.mocked(useGoals).mockReturnValue(goalsWith({ goals, saveGoals }));
      renderHome();

      fireEvent.click(screen.getByRole("button", { name: "Editar metas" }));
      const dialog = screen.getByRole("dialog", { name: "Metas diárias" });
      fireEvent.change(within(dialog).getByRole("textbox", { name: "Carboidratos" }), {
        target: { value: "250" },
      });
      fireEvent.click(within(dialog).getByRole("button", { name: "Salvar" }));

      expect(saveGoals).toHaveBeenCalledWith({ ...goals, carbohydrate: 250 });
      await vi.waitFor(() =>
        expect(screen.queryByRole("dialog", { name: "Metas diárias" })).not.toBeInTheDocument(),
      );
    });

    test("keeps the dialog open when saving fails", async () => {
      const saveGoals = vi.fn().mockResolvedValue(false);
      vi.mocked(useGoals).mockReturnValue(goalsWith({ goals, saveGoals }));
      renderHome();

      fireEvent.click(screen.getByRole("button", { name: "Editar metas" }));
      fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

      await vi.waitFor(() => expect(saveGoals).toHaveBeenCalled());
      expect(screen.getByRole("dialog", { name: "Metas diárias" })).toBeInTheDocument();
    });

    test("closes the dialog on cancel, forgetting the last save error", () => {
      const clearSaveError = vi.fn();
      vi.mocked(useGoals).mockReturnValue(
        goalsWith({ goals, saveError: "Meta de gorduras inválida.", clearSaveError }),
      );
      renderHome();

      fireEvent.click(screen.getByRole("button", { name: "Editar metas" }));
      fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));

      expect(screen.queryByRole("dialog", { name: "Metas diárias" })).not.toBeInTheDocument();
      expect(clearSaveError).toHaveBeenCalled();
    });
  });
});
