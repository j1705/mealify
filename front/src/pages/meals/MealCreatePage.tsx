import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import MealForm from "../../components/meals/MealForm";
import { createMeal } from "../../services/mealService";
import { toMealInput, type MealFormValues } from "../../components/meals/mealFormValues";
import SaveErrorAlert from "../../components/ui/SaveErrorAlert";
import { useSaveAction } from "../../hooks/useSaveAction";
import PageHeader from "../../components/ui/PageHeader";
import Card from "../../components/ui/Card";
import { useDateParam } from "../../hooks/useDateParam";
import { useMealTypes } from "../../hooks/useMealTypes";
import { todayISODate } from "../../utils/date";
import { suggestSystemMealType } from "../../utils/mealTypeSuggestion";

function emptyMealOn(date: string): MealFormValues {
  return { mealTypeId: null, description: "", date, items: [], recipes: [] };
}

export default function MealCreatePage() {
  const navigate = useNavigate();
  const dateParam = useDateParam();
  const [typedValues, setValues] = useState<MealFormValues>(() =>
    emptyMealOn(dateParam ?? todayISODate()),
  );
  const { mealTypes, error: mealTypesError, createMealType } = useMealTypes();
  const suggestedMealTypeId = useMemo(
    () => suggestSystemMealType(new Date().getHours(), mealTypes)?.id ?? null,
    [mealTypes],
  );
  const values = { ...typedValues, mealTypeId: typedValues.mealTypeId ?? suggestedMealTypeId };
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
          mealTypes={mealTypes}
          mealTypesError={mealTypesError}
          onCreateMealType={createMealType}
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
