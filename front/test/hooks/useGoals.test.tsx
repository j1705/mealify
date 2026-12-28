import { act, renderHook, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { ToastProvider } from "../../src/components/ui/ToastProvider";
import { useGoals } from "../../src/hooks/useGoals";
import * as goalsService from "../../src/services/goalsService";

const NO_GOALS = { calories: null, protein: null, carbohydrate: null, fat: null, fiber: null };
const goals = { calories: 2000, protein: 130, carbohydrate: 250, fat: 65, fiber: 30 };

function renderGoals() {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <ToastProvider>{children}</ToastProvider>
  );
  return renderHook(() => useGoals(), { wrapper });
}

describe("useGoals", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("starts without goals and loads the user's", async () => {
    vi.spyOn(goalsService, "getGoals").mockResolvedValue(goals);

    const { result } = renderGoals();

    expect(result.current.goals).toEqual(NO_GOALS);
    await waitFor(() => expect(result.current.goals).toEqual(goals));
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  test("exposes a loading error", async () => {
    vi.spyOn(goalsService, "getGoals").mockRejectedValue(new Error("Falhou"));

    const { result } = renderGoals();

    await waitFor(() => expect(result.current.error).toBe("Falhou"));
  });

  test("saves the goals, shows them and tells the user", async () => {
    vi.spyOn(goalsService, "getGoals").mockResolvedValue(NO_GOALS);
    const updateGoals = vi.spyOn(goalsService, "updateGoals").mockResolvedValue(goals);
    const { result } = renderGoals();
    await waitFor(() => expect(result.current.loading).toBe(false));

    let saved = false;
    await act(async () => {
      saved = await result.current.saveGoals(goals);
    });

    expect(saved).toBe(true);
    expect(updateGoals).toHaveBeenCalledWith(goals);
    expect(result.current.goals).toEqual(goals);
    expect(result.current.saveError).toBeNull();
    expect(screen.getByText("Metas salvas!")).toBeInTheDocument();
  });

  test("keeps the goals it had when saving fails", async () => {
    vi.spyOn(goalsService, "getGoals").mockResolvedValue(goals);
    vi.spyOn(goalsService, "updateGoals").mockRejectedValue(
      new Error("Meta de gorduras inválida."),
    );
    const { result } = renderGoals();
    await waitFor(() => expect(result.current.goals).toEqual(goals));

    let saved = true;
    await act(async () => {
      saved = await result.current.saveGoals({ ...goals, fat: 5000 });
    });

    expect(saved).toBe(false);
    expect(result.current.goals).toEqual(goals);
    expect(result.current.saveError).toBe("Meta de gorduras inválida.");
    expect(result.current.saving).toBe(false);
  });
});
