import { useState } from "react";
import { useNavigate } from "react-router-dom";
import RecipeForm from "../../components/recipes/RecipeForm";
import { createRecipe } from "../../services/recipeService";
import {
  EMPTY_RECIPE_FORM_VALUES,
  toRecipeInput,
  type RecipeFormValues,
} from "../../components/recipes/recipeFormValues";
import SaveErrorAlert from "../../components/ui/SaveErrorAlert";
import { useSaveAction } from "../../hooks/useSaveAction";
import PageHeader from "../../components/ui/PageHeader";
import Card from "../../components/ui/Card";

export default function RecipeCreatePage() {
  const navigate = useNavigate();
  const [values, setValues] = useState<RecipeFormValues>(EMPTY_RECIPE_FORM_VALUES);
  const { saving, error, submit } = useSaveAction({
    save: () => createRecipe(toRecipeInput(values)),
    successMessage: "Receita criada com sucesso!",
    redirectTo: "/recipes",
  });

  return (
    <section>
      <PageHeader
        title="Nova receita"
        subtitle="Junte os itens que você costuma usar juntos."
        backTo="/recipes"
      />

      <SaveErrorAlert error={error} />

      <Card>
        <RecipeForm
          values={values}
          onChange={setValues}
          onSubmit={submit}
          submitLabel={saving ? "Salvando..." : "Salvar"}
          disabled={saving}
          onCancel={() => navigate("/recipes")}
        />
      </Card>
    </section>
  );
}
