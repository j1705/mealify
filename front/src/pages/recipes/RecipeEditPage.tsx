import { useState } from "react";
import { useNavigate } from "react-router-dom";
import RecipeForm from "../../components/recipes/RecipeForm";
import { useRecipe } from "../../hooks/useRecipe";
import { useNumericParam } from "../../hooks/useNumericParam";
import { updateRecipe } from "../../services/recipeService";
import {
  toRecipeFormValues,
  toRecipeInput,
  type RecipeFormValues,
} from "../../components/recipes/recipeFormValues";
import SaveErrorAlert from "../../components/ui/SaveErrorAlert";
import { useSaveAction } from "../../hooks/useSaveAction";
import PageHeader from "../../components/ui/PageHeader";
import Card from "../../components/ui/Card";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import { SkeletonRows } from "../../components/ui/Skeleton";

export default function RecipeEditPage() {
  const recipeId = useNumericParam("recipeId");
  const { data: recipe, loading, error, reload } = useRecipe(recipeId);

  return (
    <section>
      <PageHeader
        title="Editar receita"
        subtitle="Atualize os itens e o rendimento desta receita."
        backTo="/recipes"
      />

      {loading && (
        <Card>
          <SkeletonRows rows={6} height={40} />
        </Card>
      )}

      {!loading && error && (
        <Card>
          <Alert
            variant="error"
            title="Não foi possível carregar a receita"
            actions={
              <Button size="sm" variant="secondary" onClick={reload}>
                Tentar novamente
              </Button>
            }
          >
            {error}
          </Alert>
        </Card>
      )}

      {!loading && recipe && (
        <RecipeEditForm key={recipe.id} recipeId={recipe.id} initial={toRecipeFormValues(recipe)} />
      )}
    </section>
  );
}

function RecipeEditForm({ recipeId, initial }: { recipeId: number; initial: RecipeFormValues }) {
  const navigate = useNavigate();
  const [values, setValues] = useState(initial);
  const { saving, error, submit } = useSaveAction({
    save: () => updateRecipe(recipeId, toRecipeInput(values)),
    successMessage: "Receita atualizada com sucesso!",
    redirectTo: "/recipes",
  });

  return (
    <>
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
    </>
  );
}
