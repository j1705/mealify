import { useEffect, useMemo, useRef } from "react";
import styles from "./MealForm.module.css";
import { isValidQuantityText, toMealItemInput, type MealFormValues } from "./mealFormValues";
import Field from "../ui/Field";
import Input from "../ui/Input";
import Textarea from "../ui/Textarea";
import Button from "../ui/Button";
import Alert from "../ui/Alert";
import MealItemsEditor from "./MealItemsEditor";
import MealSummary from "./MealSummary";
import TagPicker from "./TagPicker";
import type { Tag } from "../../types/Tag";
import { calculateMealBreakdown, sumTotals } from "../../utils/nutrition";
import { useFormValidation, type FieldErrors } from "../../hooks/useFormValidation";
import { useItemsById } from "../../hooks/useItemsById";
import { DESCRIPTION_MAX_LENGTH, validateDescription } from "../../utils/validation";

type MealFormProps = {
  tags: Tag[];
  tagsError?: string | null;
  onCreateTag?: (name: string) => Promise<Tag>;
  values: MealFormValues;
  onChange: (values: MealFormValues) => void;
  onSubmit: () => void;
  submitLabel: string;
  disabled?: boolean;
  onCancel?: () => void;
};

function validate(values: MealFormValues): FieldErrors<MealFormValues> {
  const errors: FieldErrors<MealFormValues> = {};
  if (values.tagId === null) errors.tagId = "Selecione o tipo da refeição.";
  const descriptionError = validateDescription(values.description);
  if (descriptionError) errors.description = descriptionError;
  if (!values.date) {
    errors.date = "Selecione a data.";
  }
  if (!values.items || values.items.length === 0) {
    errors.items = "Adicione pelo menos um item.";
  } else if (values.items.some(({ quantity }) => !isValidQuantityText(quantity))) {
    errors.items = "A quantidade de cada item deve ser maior que 0.";
  }
  return errors;
}

export default function MealForm({
  tags,
  tagsError,
  onCreateTag,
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
  const createAndPickTag = onCreateTag
    ? async (name: string) => {
        const tag = await onCreateTag(name);
        latestUpdate.current("tagId", tag.id);
      }
    : undefined;
  const itemIds = useMemo(() => values.items.map(({ itemId }) => itemId), [values.items]);
  const { itemsById, missingIds, remember } = useItemsById(itemIds);

  const totals = useMemo(
    () => sumTotals(calculateMealBreakdown(values.items.map(toMealItemInput), itemsById)),
    [values.items, itemsById],
  );

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit}>
      <div className={styles.section}>
        <Field
          label="Tipo da refeição"
          htmlFor="meal-tag"
          required
          error={errors.tagId ?? tagsError ?? undefined}
        >
          <TagPicker
            id="meal-tag"
            label="Tipo da refeição"
            tags={tags}
            value={values.tagId}
            onChange={(tagId) => update("tagId", tagId)}
            onCreate={createAndPickTag}
            invalid={!!errors.tagId}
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

        <MealItemsEditor
          itemsById={itemsById}
          missingIds={missingIds}
          onItemPicked={remember}
          value={values.items}
          onChange={(items) => update("items", items)}
          highlightInvalidQuantities={submitted}
        />
        {errors.items && <Alert variant="warning">{errors.items}</Alert>}
        <MealSummary totals={totals} />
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
