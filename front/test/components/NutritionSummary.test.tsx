import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import NutritionSummary from "../../src/components/ui/NutritionSummary";

const totals = { calories: 450, protein: 30, carbohydrate: 40, fat: 10 };

describe("NutritionSummary", () => {
  test("shows the fiber next to the macronutrients", () => {
    render(
      <NutritionSummary
        title="Total"
        totals={totals}
        fiber={{ amount: 12, itemsWithoutData: 1 }}
      />,
    );

    expect(screen.getByText("Fibras").parentElement).toHaveTextContent("Fibras≥ 12g");
  });
});
