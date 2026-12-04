import { fireEvent, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import MealCreatePage from "../../src/pages/meals/MealCreatePage";
import { listItems } from "../../src/services/itemService";
import { createMeal } from "../../src/services/mealService";
import { listTags } from "../../src/services/tagService";
import { renderWithProviders } from "../renderWithProviders";
import { preWorkoutTag, visibleTags } from "../tagFixtures";

vi.mock("../../src/services/mealService");
vi.mock("../../src/services/itemService");
vi.mock("../../src/services/tagService");

const LUNCH_TIME = new Date(2026, 10, 21, 12, 30);

describe("MealCreatePage", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(LUNCH_TIME);
    vi.mocked(createMeal).mockResolvedValue();
    vi.mocked(listItems).mockResolvedValue({
      data: [],
      pagination: { page: 1, limit: 8, total: 0, totalPages: 0 },
    });
    vi.mocked(listTags).mockResolvedValue(visibleTags);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test("marks the tag of the current time", async () => {
    renderWithProviders(<MealCreatePage />);

    expect(await screen.findByRole("radio", { name: "Almoço" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  test("keeps the tag the user picks over the suggestion", async () => {
    renderWithProviders(<MealCreatePage />);

    fireEvent.click(await screen.findByRole("radio", { name: "Pré-treino" }));

    expect(screen.getByRole("radio", { name: "Pré-treino" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    expect(screen.getByRole("radio", { name: "Almoço" })).toHaveAttribute("aria-checked", "false");
  });

  test("asks for a tag when none is chosen", async () => {
    vi.mocked(listTags).mockResolvedValue([preWorkoutTag]);
    renderWithProviders(<MealCreatePage />);
    await screen.findByRole("radio", { name: "Pré-treino" });

    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(await screen.findByText("Selecione o tipo da refeição.")).toBeInTheDocument();
    expect(createMeal).not.toHaveBeenCalled();
  });
});
