import { useState, type KeyboardEvent } from "react";
import styles from "./MealTypeNameField.module.css";
import Button from "../ui/Button";
import Input from "../ui/Input";
import { MEAL_TYPE_NAME_MAX_LENGTH, validateMealTypeName } from "../../utils/validation";

type MealTypeNameFieldProps = {
  label: string;
  submitLabel: string;
  fallbackErrorMessage: string;
  initialName?: string;
  placeholder?: string;
  onSubmit: (name: string) => Promise<void>;
  onClose: () => void;
};

export default function MealTypeNameField({
  label,
  submitLabel,
  fallbackErrorMessage,
  initialName = "",
  placeholder,
  onSubmit,
  onClose,
}: MealTypeNameFieldProps) {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit() {
    const invalidName = validateMealTypeName(name);
    if (invalidName) {
      setError(invalidName);
      return;
    }
    setSaving(true);
    try {
      await onSubmit(name);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : fallbackErrorMessage);
      setSaving(false);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      void submit();
    } else if (event.key === "Escape") {
      event.preventDefault();
      onClose();
    }
  }

  return (
    <div className={styles.field}>
      <div className={styles.row}>
        <Input
          aria-label={label}
          placeholder={placeholder}
          value={name}
          maxLength={MEAL_TYPE_NAME_MAX_LENGTH}
          onChange={(e) => {
            setName(e.target.value);
            setError(null);
          }}
          onKeyDown={handleKeyDown}
          invalid={!!error}
          disabled={saving}
          autoFocus
        />
        <Button type="button" size="sm" onClick={() => void submit()} disabled={saving}>
          {submitLabel}
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={onClose} disabled={saving}>
          Cancelar
        </Button>
      </div>
      {error && (
        <span className={styles.error} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
