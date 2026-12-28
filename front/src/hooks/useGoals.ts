import { useCallback, useState } from "react";
import { useToast } from "../components/ui/toastContext";
import { getGoals, updateGoals } from "../services/goalsService";
import type { Goals } from "../types/Goals";
import { useAsync } from "./useAsync";

export const NO_GOALS: Goals = {
  calories: null,
  protein: null,
  carbohydrate: null,
  fat: null,
  fiber: null,
};

const UNEXPECTED_ERROR = "Erro inesperado";

function loadGoals(signal: AbortSignal) {
  return getGoals(signal);
}

export function useGoals() {
  const { showToast } = useToast();
  const loaded = useAsync(loadGoals);
  const [savedGoals, setSavedGoals] = useState<Goals | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  async function saveGoals(goals: Goals): Promise<boolean> {
    setSaving(true);
    setSaveError(null);
    try {
      setSavedGoals(await updateGoals(goals));
      showToast("Metas salvas!");
      return true;
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : UNEXPECTED_ERROR);
      return false;
    } finally {
      setSaving(false);
    }
  }

  const clearSaveError = useCallback(() => setSaveError(null), []);

  return {
    goals: savedGoals ?? loaded.data ?? NO_GOALS,
    loading: loaded.loading,
    error: loaded.error,
    saving,
    saveError,
    saveGoals,
    clearSaveError,
  };
}
