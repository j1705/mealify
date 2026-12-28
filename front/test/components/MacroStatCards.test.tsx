import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import MacroStatCards from "../../src/components/meals/MacroStatCards";

const totals = { calories: 452.6, protein: 30.25, carbohydrate: 40, fat: 9.94 };
const fiber = { amount: 12.25, itemsWithoutData: 0 };

describe("MacroStatCards", () => {
  test("shows the calories and each macronutrient with its unit", () => {
    render(<MacroStatCards totals={totals} fiber={fiber} caloriesLabel="Calorias totais" />);

    expect(screen.getByText("Calorias totais").parentElement).toHaveTextContent("453kcal");
    expect(screen.getByText("Proteínas").parentElement).toHaveTextContent("30.3g");
    expect(screen.getByText("Carboidratos").parentElement).toHaveTextContent("40g");
    expect(screen.getByText("Gorduras").parentElement).toHaveTextContent("9.9g");
  });

  test("shows the fiber, telling how many items have no data", () => {
    render(
      <MacroStatCards
        totals={totals}
        fiber={{ amount: 12.25, itemsWithoutData: 2 }}
        caloriesLabel="Calorias totais"
      />,
    );

    const card = screen.getByText("Fibras").parentElement;
    expect(card).toHaveTextContent("12.3g");
    expect(card).toHaveTextContent("2 itens sem informação");
  });

  test("shows a dash without unit when no item has fiber data", () => {
    render(
      <MacroStatCards
        totals={totals}
        fiber={{ amount: null, itemsWithoutData: 1 }}
        caloriesLabel="Calorias totais"
      />,
    );

    expect(screen.getByText("—").parentElement?.textContent).toBe("—");
  });

  test("shows an optional hint under the calories", () => {
    render(
      <MacroStatCards
        totals={totals}
        fiber={fiber}
        caloriesLabel="Total de calorias"
        caloriesHint="Nenhuma refeição hoje"
      />,
    );

    expect(screen.getByText("Nenhuma refeição hoje")).toBeInTheDocument();
  });

  test("shows the progress of each daily goal, when given the goals", () => {
    render(
      <MacroStatCards
        totals={totals}
        fiber={fiber}
        caloriesLabel="Total de calorias"
        goals={{ calories: 2000, protein: 20, carbohydrate: null, fat: 20, fiber: 25 }}
      />,
    );

    expect(screen.getByText("23% de 2000 kcal")).toBeInTheDocument();
    expect(screen.getByText("10.3 g acima da meta")).toBeInTheDocument();
    expect(screen.getByText("Sem meta")).toBeInTheDocument();
    expect(screen.getByText("50% de 20 g")).toBeInTheDocument();
    expect(screen.getByText("49% de 25 g")).toBeInTheDocument();
  });

  test("shows no goal progress without the goals", () => {
    render(<MacroStatCards totals={totals} fiber={fiber} caloriesLabel="Calorias totais" />);

    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    expect(screen.queryByText("Sem meta")).not.toBeInTheDocument();
  });
});
