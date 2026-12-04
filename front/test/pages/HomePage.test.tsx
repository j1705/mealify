import { screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { useHomeSummary } from "../../src/hooks/useHomeSummary";
import HomePage from "../../src/pages/HomePage";
import { renderWithAuth } from "../renderWithAuth";

vi.mock("../../src/hooks/useHomeSummary");

const julio = { userId: 1, email: "julio@example.com", name: "Julio Calheiros" };

function renderAt(hour: number) {
  vi.setSystemTime(new Date(2026, 11, 4, hour, 30));
  renderWithAuth(<HomePage />, { auth: { status: "authenticated", user: julio } });
}

describe("HomePage", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.mocked(useHomeSummary).mockReturnValue({
      todayMealCount: 0,
      todayTotals: { calories: 0, protein: 0, carbohydrate: 0, fat: 0 },
      recentMeals: [],
      mostUsedItems: [],
      itemCount: 1,
      loading: false,
      error: null,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test.each([
    [9, "Bom dia, Julio!"],
    [15, "Boa tarde, Julio!"],
    [21, "Boa noite, Julio!"],
  ])("greets the user by the first name at %i hours", (hour, title) => {
    renderAt(hour);

    expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
  });
});
