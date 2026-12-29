import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, test, vi } from "vitest";
import App from "../../src/App";
import { getCurrentUser } from "../../src/services/authService";
import { getMeal } from "../../src/services/mealService";
import { listMealTypes } from "../../src/services/mealTypeService";

vi.mock("../../src/services/authService");
vi.mock("../../src/services/mealService");
vi.mock("../../src/services/mealTypeService");

function renderAppAt(route: string) {
  render(
    <MemoryRouter initialEntries={[route]}>
      <App />
    </MemoryRouter>,
  );
}

describe("App routes", () => {
  beforeEach(() => {
    vi.mocked(getMeal).mockReturnValue(new Promise(() => {}));
  });

  test.each([
    "/",
    "/items",
    "/items/new",
    "/items/3/edit",
    "/meals",
    "/meals/new",
    "/meals/7",
    "/meals/7/edit",
    "/meal-types",
    "/recipes",
    "/recipes/new",
    "/recipes/7/edit",
  ])("sends an anonymous visitor of %s to the login", async (route) => {
    vi.mocked(getCurrentUser).mockResolvedValue(null);

    renderAppAt(route);

    expect(await screen.findByRole("heading", { name: "Entrar" })).toBeInTheDocument();
  });

  test("opens the page for a logged in user", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue({
      userId: 1,
      email: "ana@example.com",
      name: "Ana Silva",
    });

    renderAppAt("/meals/7");

    expect(await screen.findByText("Ana Silva")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Entrar" })).not.toBeInTheDocument();
  });

  test("opens the meal types page for a logged in user", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue({
      userId: 1,
      email: "ana@example.com",
      name: "Ana Silva",
    });
    vi.mocked(listMealTypes).mockResolvedValue([]);

    renderAppAt("/meal-types");

    expect(
      await screen.findByRole("heading", { name: "Tipos de refeição", level: 1 }),
    ).toBeInTheDocument();
  });

  test.each(["/login", "/register"])("keeps %s open to anonymous visitors", async (route) => {
    vi.mocked(getCurrentUser).mockResolvedValue(null);

    renderAppAt(route);

    expect(await screen.findByRole("heading", { name: /Entrar|Criar conta/ })).toBeInTheDocument();
  });
});
