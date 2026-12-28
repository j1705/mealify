import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import MealSummary from "../../src/components/meals/MealSummary";

const totals = { calories: 450, protein: 30, carbohydrate: 40, fat: 10 };

describe("MealSummary", () => {
  test("shows the fiber next to the macronutrients", () => {
    render(<MealSummary totals={totals} fiber={{ amount: 12, itemsWithoutData: 1 }} />);

    expect(screen.getByText("Fibras").parentElement).toHaveTextContent("Fibras≥ 12g");
  });
});
