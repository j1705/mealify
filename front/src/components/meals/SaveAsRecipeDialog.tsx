import { useId, useState } from "react";
import styles from "./SaveAsRecipeDialog.module.css";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import FormDialog from "../ui/FormDialog";
import RecipeIdentityFields from "../recipes/RecipeIdentityFields";
import {
  EMPTY_RECIPE_FORM_VALUES,
  parseServings,
  validateRecipeIdentity,
  type RecipeIdentity,
} from "../recipes/recipeFormValues";
import { useFormValidation, type FieldErrors } from "../../hooks/useFormValidation";
import { useSaving } from "../../hooks/useSaving";
import { createRecipe } from "../../services/recipeService";
import type { MealItem } from "../../types/Meal";
import type { RecipeInput } from "../../types/Recipe";
import { unitLabel } from "../../utils/nutrition";

const INSTRUCTIONS = "Escolha os itens que fazem parte da receita. A refeição não muda.";
const ONLY_LOOSE_ITEMS = "Só aparecem os itens que ainda não estão em uma receita.";

type SaveAsRecipeDialogProps = {
  items: MealItem[];
  mealHasRecipes: boolean;
  onSaved: () => void;
  onCancel: () => void;
};

type SaveAsRecipeValues = RecipeIdentity & { pickedIds: number[] };

function validate(values: SaveAsRecipeValues): FieldErrors<SaveAsRecipeValues> {
  const errors: FieldErrors<SaveAsRecipeValues> = validateRecipeIdentity(values);
  if (values.pickedIds.length === 0) errors.pickedIds = "Marque pelo menos um item.";
  return errors;
}

function toRecipeInput(
  { name, servings, pickedIds }: SaveAsRecipeValues,
  items: MealItem[],
): RecipeInput {
  return {
    name,
    servings: parseServings(servings),
    items: items
      .filter(({ itemId }) => pickedIds.includes(itemId))
      .map(({ itemId, quantity }) => ({ itemId, quantity })),
  };
}

export default function SaveAsRecipeDialog({
  items,
  mealHasRecipes,
  onSaved,
  onCancel,
}: SaveAsRecipeDialogProps) {
  const idPrefix = useId();
  const [values, setValues] = useState<SaveAsRecipeValues>({
    name: EMPTY_RECIPE_FORM_VALUES.name,
    servings: EMPTY_RECIPE_FORM_VALUES.servings,
    pickedIds: items.map(({ itemId }) => itemId),
  });
  const { saving, error, run } = useSaving();
  const { errors, update, handleSubmit } = useFormValidation({
    values,
    onChange: setValues,
    validate,
    onSubmit: () =>
      run(async () => {
        await createRecipe(toRecipeInput(values, items));
        onSaved();
      }),
  });

  function togglePicked(itemId: number) {
    const { pickedIds } = values;
    update(
      "pickedIds",
      pickedIds.includes(itemId)
        ? pickedIds.filter((pickedId) => pickedId !== itemId)
        : [...pickedIds, itemId],
    );
  }

  return (
    <FormDialog
      title="Salvar como receita"
      description={mealHasRecipes ? `${INSTRUCTIONS} ${ONLY_LOOSE_ITEMS}` : INSTRUCTIONS}
      error={error}
      saving={saving}
      onCancel={onCancel}
    >
      <form className={styles.form} noValidate onSubmit={handleSubmit}>
        <RecipeIdentityFields values={values} errors={errors} onChange={update} />

        <fieldset className={styles.items}>
          <legend className={styles.legend}>Itens da receita</legend>
          {items.map((item) => {
            const id = `${idPrefix}-${item.itemId}`;
            return (
              <div key={item.itemId} className={styles.item}>
                <input
                  id={id}
                  type="checkbox"
                  checked={values.pickedIds.includes(item.itemId)}
                  onChange={() => togglePicked(item.itemId)}
                />
                <label htmlFor={id}>{item.name}</label>
                <span
                  className={styles.quantity}
                >{`${item.quantity} ${unitLabel(item.unit)}`}</span>
              </div>
            );
          })}
        </fieldset>
        {errors.pickedIds && <Alert variant="warning">{errors.pickedIds}</Alert>}

        <div className={styles.actions}>
          <Button type="button" variant="secondary" onClick={onCancel} disabled={saving}>
            Cancelar
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? "Salvando..." : "Salvar receita"}
          </Button>
        </div>
      </form>
    </FormDialog>
  );
}
