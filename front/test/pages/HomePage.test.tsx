import { fireEvent, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { useHomeSummary } from "../../src/hooks/useHomeSummary";
import { useWeekTotals } from "../../src/hooks/useWeekTotals";
import HomePage from "../../src/pages/HomePage";
import type { Meal } from "../../src/types/Meal";
import { renderWithAuth } from "../renderWithAuth";

vi.mock("../../src/hooks/useHomeSummary");
vi.mock("../../src/hooks/useWeekTotals");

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
  items: [],
};

function summaryWith(overrides: Partial<ReturnType<typeof useHomeSummary>> = {}) {
  return {
    dayMealCount: 0,
    dayTotals: { calories: 0, protein: 0, carbohydrate: 0, fat: 0 },
    dayMeals: [],
    mostUsedItems: [],
    itemCount: 1,
    loading: false,
    error: null,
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
});
