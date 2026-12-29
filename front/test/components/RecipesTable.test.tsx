import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, test, vi } from "vitest";
import RecipesTable from "../../src/components/recipes/RecipesTable";
import { beanPot } from "../recipeFixtures";

function renderTable(recipe = beanPot) {
  const onDelete = vi.fn();
  render(
    <MemoryRouter>
      <RecipesTable recipes={[recipe]} onDelete={onDelete} />
    </MemoryRouter>,
  );
  return onDelete;
}

describe("RecipesTable", () => {
  test("shows the values of one serving", () => {
    renderTable();

    expect(screen.getByRole("columnheader", { name: "Kcal / porção" })).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "120 kcal por porção" })).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "Proteínas 7.5g" })).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "Fibras 12g" })).toBeInTheDocument();
  });

  test("tells the servings and the items under the name", () => {
    renderTable();

    const header = screen.getByRole("rowheader", { name: /Bean pot/ });
    expect(header).toHaveTextContent("Rende 8 porções");
    expect(header).toHaveTextContent("Beans");
  });

  test("tells a single serving in the singular", () => {
    renderTable({ ...beanPot, servings: 1 });

    expect(screen.getByRole("rowheader", { name: /Bean pot/ })).toHaveTextContent(/Rende 1 porção/);
  });

  test("links to the edit page and asks to delete", () => {
    const onDelete = renderTable();

    expect(screen.getByRole("link", { name: "Editar Bean pot" })).toHaveAttribute(
      "href",
      "/recipes/7/edit",
    );
    fireEvent.click(screen.getByRole("button", { name: "Excluir Bean pot" }));
    expect(onDelete).toHaveBeenCalledWith(beanPot);
  });
});
