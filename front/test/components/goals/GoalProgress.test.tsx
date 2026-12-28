import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import GoalProgress from "../../../src/components/goals/GoalProgress";

describe("GoalProgress", () => {
  test("shows how much of the goal was reached", () => {
    render(<GoalProgress value={742} goal={2000} kind="calories" color="green" />);

    expect(screen.getByText("37% de 2000 kcal")).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "37");
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "37% de 2000 kcal");
  });

  test("shows how far past the goal it went", () => {
    render(<GoalProgress value={142.5} goal={130} kind="protein" color="blue" />);

    expect(screen.getByText("12.5 g acima da meta")).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
  });

  test("shows a goal in grams with its decimals", () => {
    render(<GoalProgress value={30} goal={97.5} kind="fat" color="purple" />);

    expect(screen.getByText("31% de 97.5 g")).toBeInTheDocument();
  });

  test("shows the fiber goal as reached, not exceeded", () => {
    render(<GoalProgress value={42} goal={30} kind="fiber" color="teal" />);

    expect(screen.getByText("Meta atingida")).toBeInTheDocument();
    const bar = screen.getByRole("progressbar");
    expect(bar).toHaveAttribute("aria-valuenow", "100");
    expect(bar.firstElementChild).toHaveStyle({ background: "teal" });
  });

  test("tells there is no data instead of 0% when the amount is unknown", () => {
    render(<GoalProgress value={null} goal={30} kind="fiber" color="teal" />);

    expect(screen.getByText("Sem informação")).toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });

  test("tells there is no goal", () => {
    render(<GoalProgress value={742} goal={null} kind="calories" color="green" />);

    expect(screen.getByText("Sem meta")).toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });
});
