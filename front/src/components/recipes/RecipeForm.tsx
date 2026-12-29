import { useMemo, useState } from "react";
import styles from "./RecipeForm.module.css";
import RecipeIdentityFields from "./RecipeIdentityFields";
import {
  parseServings,
  perServing,
  SINGLE_SERVING,
  validateRecipeIdentity,
  type RecipeFormValues,
} from "./recipeFormValues";
import ItemQuantitiesEditor from "../items/ItemQuantitiesEditor";
import { toItemQuantity, validateItemQuantities } from "../items/itemQuantityDraft";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import NutritionSummary from "../ui/NutritionSummary";
import { useFormValidation, type FieldErrors } from "../../hooks/useFormValidation";
import { useItemQuantities } from "../../hooks/useItemQuantities";
import { formatKcal } from "../../utils/nutrition";

type RecipeFormProps = {
  values: RecipeFormValues;
  onChange: (values: RecipeFormValues) => void;
  onSubmit: () => void;
  onCancel: () => void;
  submitLabel: string;
  disabled: boolean;
};

function validate(values: RecipeFormValues): FieldErrors<RecipeFormValues> {
  const errors: FieldErrors<RecipeFormValues> = validateRecipeIdentity(values);
  const itemsError = validateItemQuantities(values.items);
  if (itemsError) errors.items = itemsError;
  return errors;
}

export default function RecipeForm({
  values,
  onChange,
  onSubmit,
  onCancel,
  submitLabel,
  disabled,
}: RecipeFormProps) {
  const { errors, submitted, update, handleSubmit } = useFormValidation({
    values,
    onChange,
    validate,
    onSubmit,
  });
  const [itemSearch, setItemSearch] = useState("");
  const quantities = useMemo(() => values.items.map(toItemQuantity), [values.items]);
  const { itemsById, missingIds, remember, totals, fiber } = useItemQuantities(quantities);
  const servings = parseServings(values.servings) || SINGLE_SERVING;
  const serving = perServing({ totals, fiber }, servings);

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit}>
      <div className={styles.section}>
        <RecipeIdentityFields values={values} errors={errors} onChange={update} />
      </div>

      <div className={styles.section}>
        <span className={styles.sectionTitle}>Itens da receita</span>

        <ItemQuantitiesEditor
          search={itemSearch}
          onSearchChange={setItemSearch}
          itemsById={itemsById}
          missingIds={missingIds}
          onItemPicked={remember}
          value={values.items}
          onChange={(items) => update("items", items)}
          highlightInvalidQuantities={submitted}
          emptyDescription="Busque acima e adicione os itens desta receita."
          newItemDescription="Depois de criado, ele entra nesta receita."
        />
        {errors.items && <Alert variant="warning">{errors.items}</Alert>}
        <NutritionSummary
          title="Por porção"
          totals={serving.totals}
          fiber={serving.fiber}
          note={
            servings === SINGLE_SERVING
              ? undefined
              : `Receita inteira: ${formatKcal(totals.calories)}`
          }
        />
      </div>

      <div className={styles.actions}>
        <Button type="button" variant="secondary" onClick={onCancel} disabled={disabled}>
          Cancelar
        </Button>
        <Button type="submit" disabled={disabled}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
