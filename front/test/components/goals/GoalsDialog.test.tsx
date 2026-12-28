import { createEvent, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import GoalsDialog from "../../../src/components/goals/GoalsDialog";
import type { Goals } from "../../../src/types/Goals";

const goals: Goals = { calories: 2000, protein: 130, carbohydrate: null, fat: 65, fiber: 30 };

function renderDialog(props: Partial<Parameters<typeof GoalsDialog>[0]> = {}) {
  const onSave = vi.fn();
  const onCancel = vi.fn();
  render(
    <GoalsDialog
      goals={goals}
      saving={false}
      error={null}
      onSave={onSave}
      onCancel={onCancel}
      {...props}
    />,
  );
  return { onSave, onCancel };
}

function field(name: string) {
  return screen.getByRole("textbox", { name });
}

describe("GoalsDialog", () => {
  test("opens as a modal dialog with the current goals", () => {
    renderDialog();

    const dialog = screen.getByRole("dialog", { name: "Metas diárias" });
    expect(dialog).toHaveAttribute("open");
    expect(field("Calorias")).toHaveValue("2000");
    expect(field("Proteínas")).toHaveValue("130");
    expect(field("Carboidratos")).toHaveValue("");
    expect(field("Gorduras")).toHaveValue("65");
    expect(field("Fibras")).toHaveValue("30");
  });

  test("saves the goals typed, an empty field meaning no goal", () => {
    const { onSave } = renderDialog();

    fireEvent.change(field("Calorias"), { target: { value: "" } });
    fireEvent.change(field("Proteínas"), { target: { value: "97,5" } });
    fireEvent.change(field("Carboidratos"), { target: { value: "250" } });
    fireEvent.change(field("Fibras"), { target: { value: "25,5" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(onSave).toHaveBeenCalledWith({
      calories: null,
      protein: 97.5,
      carbohydrate: 250,
      fat: 65,
      fiber: 25.5,
    });
  });

  test("refuses an invalid goal, telling which one", () => {
    const { onSave } = renderDialog();

    fireEvent.change(field("Proteínas"), { target: { value: "0" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(onSave).not.toHaveBeenCalled();
    expect(field("Proteínas")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("A meta deve ser maior que 0.");
  });

  test("warns, without blocking, when the macronutrient goals add up far from the calories goal", () => {
    const { onSave } = renderDialog({ goals: { ...goals, carbohydrate: 250, calories: 1500 } });

    expect(screen.getByRole("status")).toHaveTextContent(
      "As metas de macros somam 2105 kcal, longe da meta de 1500 kcal.",
    );
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSave).toHaveBeenCalled();
  });

  test("tells when the macronutrient goals match the calories goal", () => {
    renderDialog();

    fireEvent.change(field("Carboidratos"), { target: { value: "250" } });

    expect(screen.getByRole("status")).toHaveTextContent(
      "As metas de macros somam 2105 kcal, em linha com a meta de calorias.",
    );
  });

  test("checks nothing while a goal is missing", () => {
    renderDialog();

    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  test("shows the error of the last save", () => {
    renderDialog({ error: "Meta de gorduras inválida." });

    expect(screen.getByText("Meta de gorduras inválida.")).toBeInTheDocument();
  });

  test("cannot be saved twice while saving", () => {
    renderDialog({ saving: true });

    expect(screen.getByRole("button", { name: "Salvando..." })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Cancelar" })).toBeDisabled();
  });

  test("closes on cancel and on Escape", () => {
    const { onCancel } = renderDialog();

    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    const dialog = screen.getByRole("dialog");
    const escape = createEvent("cancel", dialog, { cancelable: true });
    fireEvent(dialog, escape);

    expect(onCancel).toHaveBeenCalledTimes(2);
    expect(escape.defaultPrevented).toBe(true);
  });
});
