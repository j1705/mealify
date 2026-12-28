import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import WeekStrip from "../../../src/components/home/WeekStrip";
import type { DailyTotals } from "../../../src/types/Meal";

const TODAY = "2026-12-19";
const THIS_WEEK = "2026-12-14";

function day(date: string, mealCount: number, calories: number): DailyTotals {
  return {
    date,
    mealCount,
    calories,
    macronutrients: { protein: 0, carbohydrate: 0, fat: 0 },
    fiber: { amount: 0, itemsWithoutData: 0 },
  };
}

const thisWeekDays = [
  day("2026-12-14", 2, 1121.4),
  day("2026-12-15", 0, 0),
  day("2026-12-16", 1, 911),
  day("2026-12-17", 1, 1189),
  day("2026-12-18", 3, 1579),
  day("2026-12-19", 2, 742),
  day("2026-12-20", 0, 0),
];

type StripOptions = {
  weekStart?: string;
  selectedDate?: string;
  days?: DailyTotals[];
  calorieGoal?: number | null;
};

function renderStrip(options: StripOptions = {}) {
  const { weekStart, selectedDate, days, calorieGoal } = {
    weekStart: THIS_WEEK,
    selectedDate: TODAY,
    days: thisWeekDays,
    calorieGoal: null,
    ...options,
  };
  const onSelectDate = vi.fn();
  const onShowWeek = vi.fn();
  render(
    <WeekStrip
      weekStart={weekStart}
      selectedDate={selectedDate}
      today={TODAY}
      days={days}
      calorieGoal={calorieGoal}
      onSelectDate={onSelectDate}
      onShowWeek={onShowWeek}
    />,
  );
  return { onSelectDate, onShowWeek };
}

function dayButtons() {
  return within(screen.getByRole("group", { name: "Dias da semana" })).getAllByRole("button");
}

describe("WeekStrip", () => {
  test("shows the week from Monday to Sunday with the calories of each day", () => {
    renderStrip();

    expect(screen.getByText("14 – 20 de dez de 2026")).toBeInTheDocument();
    expect(dayButtons().map((button) => button.getAttribute("aria-label"))).toEqual([
      "segunda-feira, 14 de dezembro: 1121 kcal",
      "terça-feira, 15 de dezembro: sem registro",
      "quarta-feira, 16 de dezembro: 911 kcal",
      "quinta-feira, 17 de dezembro: 1189 kcal",
      "ontem: 1579 kcal",
      "hoje: 742 kcal",
      "domingo, 20 de dezembro: dia futuro",
    ]);
  });

  test("marks the chosen day and today", () => {
    renderStrip({ selectedDate: "2026-12-16" });

    const buttons = dayButtons();
    expect(buttons[2]).toHaveAttribute("aria-pressed", "true");
    expect(buttons[5]).toHaveAttribute("aria-pressed", "false");
    expect(within(buttons[5]!).getByText("hoje")).toBeInTheDocument();
    expect(within(buttons[0]!).getByText("seg")).toBeInTheDocument();
  });

  test("chooses a day", () => {
    const { onSelectDate } = renderStrip();

    fireEvent.click(dayButtons()[2]!);

    expect(onSelectDate).toHaveBeenCalledWith("2026-12-16");
  });

  test("does not let a future day be chosen", () => {
    renderStrip();

    expect(dayButtons()[6]).toBeDisabled();
  });

  test("shows the days while their calories load", () => {
    renderStrip({ days: undefined });

    expect(dayButtons()).toHaveLength(7);
    expect(dayButtons()[0]).toHaveAttribute("aria-label", "segunda-feira, 14 de dezembro");
  });

  test("moves to the previous week, and to the next one up to the current week", () => {
    const { onShowWeek } = renderStrip({ weekStart: "2026-12-07", days: undefined });

    fireEvent.click(screen.getByRole("button", { name: "Semana anterior" }));
    expect(onShowWeek).toHaveBeenLastCalledWith("2026-11-30");

    fireEvent.click(screen.getByRole("button", { name: "Próxima semana" }));
    expect(onShowWeek).toHaveBeenLastCalledWith("2026-12-14");
  });

  test("does not move past the current week", () => {
    renderStrip();

    expect(screen.getByRole("button", { name: "Próxima semana" })).toBeDisabled();
  });

  test("goes back to today only when another day is chosen", () => {
    renderStrip();
    expect(screen.queryByRole("button", { name: "Voltar para hoje" })).not.toBeInTheDocument();
  });

  test("goes back to today", () => {
    const { onSelectDate } = renderStrip({ selectedDate: "2026-12-16" });

    fireEvent.click(screen.getByRole("button", { name: "Voltar para hoje" }));

    expect(onSelectDate).toHaveBeenCalledWith(TODAY);
  });

  test("jumps to any day up to today through the date field", () => {
    const { onSelectDate } = renderStrip();
    const field = screen.getByLabelText("Escolher uma data");
    expect(field).toHaveValue(TODAY);
    expect(field).toHaveAttribute("max", TODAY);

    fireEvent.change(field, { target: { value: "2026-10-03" } });

    expect(onSelectDate).toHaveBeenCalledWith("2026-10-03");
  });

  test.each(["", "2026-12-25"])("ignores %p in the date field", (value) => {
    const { onSelectDate } = renderStrip();

    fireEvent.change(screen.getByLabelText("Escolher uma data"), { target: { value } });

    expect(onSelectDate).not.toHaveBeenCalled();
  });

  test("tells how each day measures up to the calories goal", () => {
    renderStrip({ calorieGoal: 1500 });

    expect(dayButtons().map((button) => button.getAttribute("aria-label"))).toEqual([
      "segunda-feira, 14 de dezembro: 1121 kcal, 75% da meta",
      "terça-feira, 15 de dezembro: sem registro",
      "quarta-feira, 16 de dezembro: 911 kcal, 61% da meta",
      "quinta-feira, 17 de dezembro: 1189 kcal, 79% da meta",
      "ontem: 1579 kcal, 79 kcal acima da meta",
      "hoje: 742 kcal, 49% da meta",
      "domingo, 20 de dezembro: dia futuro",
    ]);
  });
});
