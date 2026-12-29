import { useEffect, useRef } from "react";
import styles from "./MealForm.module.css";
import type { MealFormValues } from "./mealFormValues";
import Field from "../ui/Field";
import Input from "../ui/Input";
import Textarea from "../ui/Textarea";
import Button from "../ui/Button";
import Alert from "../ui/Alert";
import ItemQuantitiesEditor from "../items/ItemQuantitiesEditor";
import { validateItemQuantities } from "../items/itemQuantityDraft";
import NutritionSummary from "../ui/NutritionSummary";
import MealTypePicker from "./MealTypePicker";
import type { MealType } from "../../types/MealType";
import { useFormValidation, type FieldErrors } from "../../hooks/useFormValidation";
import { useItemQuantities } from "../../hooks/useItemQuantities";
import { DESCRIPTION_MAX_LENGTH, validateDescription } from "../../utils/validation";

type MealFormProps = {
  mealTypes: MealType[];
  mealTypesError?: string | null;
  onCreateMealType?: (name: string) => Promise<MealType>;
  values: MealFormValues;
  onChange: (values: MealFormValues) => void;
  onSubmit: () => void;
  submitLabel: string;
  disabled?: boolean;
  onCancel?: () => void;
};

function validate(values: MealFormValues): FieldErrors<MealFormValues> {
  const errors: FieldErrors<MealFormValues> = {};
  if (values.mealTypeId === null) errors.mealTypeId = "Selecione o tipo da refeição.";
  const descriptionError = validateDescription(values.description);
  if (descriptionError) errors.description = descriptionError;
  if (!values.date) {
    errors.date = "Selecione a data.";
  }
  const itemsError = validateItemQuantities(values.items);
  if (itemsError) errors.items = itemsError;
  return errors;
}

export default function MealForm({
  mealTypes,
  mealTypesError,
  onCreateMealType,
  values,
  onChange,
  onSubmit,
  submitLabel,
  disabled,
  onCancel,
}: MealFormProps) {
  const { errors, submitted, update, handleSubmit } = useFormValidation({
    values,
    onChange,
    validate,
    onSubmit,
  });
  const latestUpdate = useRef(update);
  useEffect(() => {
    latestUpdate.current = update;
  });
  const createAndPickMealType = onCreateMealType
    ? async (name: string) => {
        const mealType = await onCreateMealType(name);
        latestUpdate.current("mealTypeId", mealType.id);
      }
    : undefined;
  const { itemsById, missingIds, remember, totals, fiber } = useItemQuantities(values.items);

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit}>
      <div className={styles.section}>
        <Field
          label="Tipo da refeição"
          htmlFor="meal-type"
          required
          error={errors.mealTypeId ?? mealTypesError ?? undefined}
        >
          <MealTypePicker
            id="meal-type"
            label="Tipo da refeição"
            mealTypes={mealTypes}
            value={values.mealTypeId}
            onChange={(mealTypeId) => update("mealTypeId", mealTypeId)}
            onCreate={createAndPickMealType}
            invalid={!!errors.mealTypeId}
          />
        </Field>

        <div className={styles.dateField}>
          <Field label="Data" htmlFor="meal-date" required error={errors.date}>
            <Input
              id="meal-date"
              type="date"
              value={values.date}
              onChange={(e) => update("date", e.target.value)}
              invalid={!!errors.date}
            />
          </Field>
        </div>

        <Field
          label="Descrição"
          htmlFor="meal-description"
          hint="Opcional"
          error={errors.description}
        >
          <Textarea
            id="meal-description"
            value={values.description}
            onChange={(e) => update("description", e.target.value)}
            placeholder="Ex: Refeição pós-treino"
            invalid={!!errors.description}
            maxLength={DESCRIPTION_MAX_LENGTH}
            rows={3}
          />
        </Field>
      </div>

      <div className={styles.section}>
        <span className={styles.sectionTitle}>Itens da refeição</span>

        <ItemQuantitiesEditor
          itemsById={itemsById}
          missingIds={missingIds}
          onItemPicked={remember}
          value={values.items}
          onChange={(items) => update("items", items)}
          highlightInvalidQuantities={submitted}
          emptyDescription="Busque acima e adicione os itens desta refeição."
          newItemDescription="Depois de criado, ele entra nesta refeição."
        />
        {errors.items && <Alert variant="warning">{errors.items}</Alert>}
        <NutritionSummary title="Total da refeição" totals={totals} fiber={fiber} />
      </div>

      <div className={styles.actions}>
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel} disabled={disabled}>
            Cancelar
          </Button>
        )}
        <Button type="submit" disabled={disabled}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
