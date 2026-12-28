import { useEffect, useId, useRef, useState, type SyntheticEvent } from "react";
import styles from "./GoalsDialog.module.css";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import Field from "../ui/Field";
import Input from "../ui/Input";
import { decimalInputProps } from "../ui/decimalInputProps";
import { useFormValidation } from "../../hooks/useFormValidation";
import type { GoalKind, Goals } from "../../types/Goals";
import { goalsMismatch, goalUnit, macroGoalsCalories } from "../../utils/goals";
import {
  GOAL_KINDS,
  toGoals,
  toGoalsFormValues,
  validateGoalsForm,
  type GoalsFormValues,
} from "./goalsFormValues";

const GOAL_LABELS: Record<GoalKind, string> = {
  calories: "Calorias",
  protein: "Proteínas",
  carbohydrate: "Carboidratos",
  fat: "Gorduras",
  fiber: "Fibras",
};

type GoalsDialogProps = {
  goals: Goals;
  saving: boolean;
  error: string | null;
  onSave: (goals: Goals) => void;
  onCancel: () => void;
};

function goalsCheck(goals: Goals): string | null {
  const fromMacros = macroGoalsCalories(goals);
  if (fromMacros === null || goals.calories === null) return null;
  const sum = `As metas de macros somam ${Math.round(fromMacros)} kcal`;
  return goalsMismatch(goals)
    ? `${sum}, longe da meta de ${Math.round(goals.calories)} kcal.`
    : `${sum}, em linha com a meta de calorias.`;
}

export default function GoalsDialog({ goals, saving, error, onSave, onCancel }: GoalsDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const fieldIdPrefix = useId();
  const [values, setValues] = useState<GoalsFormValues>(() => toGoalsFormValues(goals));
  const { errors, update, handleSubmit } = useFormValidation({
    values,
    onChange: setValues,
    validate: validateGoalsForm,
    onSubmit: () => onSave(toGoals(values)),
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  function cancelUnlessSaving() {
    if (!saving) onCancel();
  }

  function handleEscape(event: SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault();
    cancelUnlessSaving();
  }

  const typedGoals = toGoals(values);
  const check = goalsCheck(typedGoals);
  const isMismatch = goalsMismatch(typedGoals);

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={titleId}
      onCancel={handleEscape}
    >
      <form className={styles.box} noValidate onSubmit={handleSubmit}>
        <div>
          <h2 id={titleId} className={styles.title}>
            Metas diárias
          </h2>
          <p className={styles.description}>
            Valem para todos os dias. Deixe um campo vazio para não ter meta nele.
          </p>
        </div>

        {error && <Alert variant="error">{error}</Alert>}

        <div className={styles.fields}>
          {GOAL_KINDS.map((kind) => {
            const id = `${fieldIdPrefix}-${kind}`;
            return (
              <Field key={kind} label={GOAL_LABELS[kind]} htmlFor={id} error={errors[kind]}>
                <Input
                  id={id}
                  adornment={goalUnit(kind)}
                  invalid={!!errors[kind]}
                  aria-invalid={!!errors[kind]}
                  disabled={saving}
                  {...decimalInputProps(values[kind], (text) => update(kind, text))}
                />
              </Field>
            );
          })}
        </div>

        {check && (
          <p role="status" className={[styles.check, isMismatch ? styles.mismatch : ""].join(" ")}>
            {check}
          </p>
        )}

        <div className={styles.actions}>
          <Button type="button" variant="secondary" onClick={onCancel} disabled={saving}>
            Cancelar
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? "Salvando..." : "Salvar"}
          </Button>
        </div>
      </form>
    </dialog>
  );
}
