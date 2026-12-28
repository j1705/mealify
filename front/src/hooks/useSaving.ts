import { useState } from "react";

const UNEXPECTED_ERROR = "Erro inesperado";

export function useSaving() {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(save: () => Promise<void>) {
    setSaving(true);
    setError(null);
    try {
      await save();
    } catch (err) {
      setError(err instanceof Error ? err.message : UNEXPECTED_ERROR);
    } finally {
      setSaving(false);
    }
  }

  return { saving, error, run };
}
