import Field from "../ui/Field";
import Input from "../ui/Input";
import { decimalInputProps } from "../ui/decimalInputProps";
import type { FieldErrors } from "../../hooks/useFormValidation";
import { servingsUnit } from "../../utils/nutrition";
import { NAME_MAX_LENGTH } from "../../utils/validation";
import { parseServings, SINGLE_SERVING, type RecipeIdentity } from "./recipeFormValues";

type RecipeIdentityFieldsProps = {
  values: RecipeIdentity;
  errors: FieldErrors<RecipeIdentity>;
  onChange: (field: keyof RecipeIdentity, value: string) => void;
};

export default function RecipeIdentityFields({
  values,
  errors,
  onChange,
}: RecipeIdentityFieldsProps) {
  return (
    <>
      <Field label="Nome" htmlFor="recipe-name" required error={errors.name}>
        <Input
          id="recipe-name"
          value={values.name}
          onChange={(e) => onChange("name", e.target.value)}
          placeholder="Ex: Sanduíche de queijo"
          invalid={!!errors.name}
          maxLength={NAME_MAX_LENGTH}
        />
      </Field>

      <Field
        label="Rendimento"
        htmlFor="recipe-servings"
        required
        hint="Quantas porções a receita inteira rende"
        error={errors.servings}
      >
        <Input
          id="recipe-servings"
          {...decimalInputProps(values.servings, (text) => onChange("servings", text))}
          adornment={servingsUnit(parseServings(values.servings) || SINGLE_SERVING)}
          invalid={!!errors.servings}
        />
      </Field>
    </>
  );
}
