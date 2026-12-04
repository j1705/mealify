import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import MealForm from "../../components/meals/MealForm";
import { createMeal } from "../../services/mealService";
import { toMealInput, type MealFormValues } from "../../components/meals/mealFormValues";
import SaveErrorAlert from "../../components/ui/SaveErrorAlert";
import { useSaveAction } from "../../hooks/useSaveAction";
import PageHeader from "../../components/ui/PageHeader";
import Card from "../../components/ui/Card";
import { useTags } from "../../hooks/useTags";
import { todayISODate } from "../../utils/date";
import { suggestSystemTag } from "../../utils/mealTagSuggestion";

function emptyMeal(): MealFormValues {
  return { tagId: null, description: "", date: todayISODate(), items: [] };
}

export default function MealCreatePage() {
  const navigate = useNavigate();
  const [typedValues, setValues] = useState<MealFormValues>(emptyMeal());
  const { tags, error: tagsError, createTag } = useTags();
  const suggestedTagId = useMemo(
    () => suggestSystemTag(new Date().getHours(), tags)?.id ?? null,
    [tags],
  );
  const values = { ...typedValues, tagId: typedValues.tagId ?? suggestedTagId };
  const { saving, error, submit } = useSaveAction({
    save: () => createMeal(toMealInput(values)),
    successMessage: "Refeição criada com sucesso!",
    redirectTo: "/meals",
  });

  return (
    <section>
      <PageHeader
        title="Nova refeição"
        subtitle="Monte sua refeição e veja o valor nutricional."
        backTo="/meals"
      />

      <SaveErrorAlert error={error} />

      <Card>
        <MealForm
          tags={tags}
          tagsError={tagsError}
          onCreateTag={createTag}
          values={values}
          onChange={setValues}
          onSubmit={submit}
          submitLabel={saving ? "Salvando..." : "Salvar"}
          disabled={saving}
          onCancel={() => navigate("/meals")}
        />
      </Card>
    </section>
  );
}
