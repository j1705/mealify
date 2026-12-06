import { useId, type ReactNode } from "react";
import styles from "./MealTypesPage.module.css";
import CustomMealTypesTable from "../../components/mealTypes/CustomMealTypesTable";
import SystemMealTypeList from "../../components/mealTypes/SystemMealTypeList";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import Card, { CardHeader } from "../../components/ui/Card";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import EmptyState from "../../components/ui/EmptyState";
import PageHeader from "../../components/ui/PageHeader";
import { SkeletonRows } from "../../components/ui/Skeleton";
import { PlusIcon } from "../../components/ui/icons";
import { useAsync } from "../../hooks/useAsync";
import { useDeleteConfirmation } from "../../hooks/useDeleteConfirmation";
import { deleteMealType, listMealTypes, updateMealType } from "../../services/mealTypeService";
import type { MealType } from "../../types/MealType";

export default function MealTypesPage() {
  const { data: mealTypes, error, reload } = useAsync(listMealTypes);

  const deletion = useDeleteConfirmation<MealType>({
    remove: (mealType) => deleteMealType(mealType.id),
    successMessage: "Tipo excluído com sucesso.",
    fallbackErrorMessage: "Não foi possível excluir o tipo",
    onDeleted: reload,
  });

  async function rename(mealType: MealType, name: string) {
    await updateMealType(mealType.id, name);
    reload();
  }

  const customMealTypes = mealTypes?.filter((mealType) => !mealType.system) ?? [];
  const systemMealTypes = mealTypes?.filter((mealType) => mealType.system) ?? [];

  return (
    <section>
      <PageHeader
        title="Tipos de refeição"
        subtitle="Organize como suas refeições são classificadas."
      />

      {error && (
        <Alert
          variant="error"
          title="Algo deu errado"
          actions={
            <Button size="sm" variant="secondary" onClick={reload}>
              Tentar novamente
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {!error && !mealTypes && (
        <Card>
          <SkeletonRows rows={4} height={20} />
        </Card>
      )}

      {!error && mealTypes && (
        <div className={styles.sections}>
          <MealTypeSection title="Seus tipos">
            {customMealTypes.length === 0 ? (
              <div className={styles.sectionBody}>
                <EmptyState
                  title="Nenhum tipo personalizado"
                  description='Crie um tipo no formulário da refeição, pelo chip "Novo tipo".'
                  action={
                    <Button to="/meals/new" leftIcon={<PlusIcon size={16} />}>
                      Nova refeição
                    </Button>
                  }
                />
              </div>
            ) : (
              <CustomMealTypesTable
                mealTypes={customMealTypes}
                onRename={rename}
                onDelete={deletion.ask}
              />
            )}
          </MealTypeSection>

          <MealTypeSection title="Tipos do sistema">
            <div className={styles.sectionBody}>
              <SystemMealTypeList mealTypes={systemMealTypes} />
            </div>
          </MealTypeSection>
        </div>
      )}

      <ConfirmDialog
        open={deletion.target !== null}
        title={`Excluir "${deletion.target?.name}"?`}
        description="Essa ação não pode ser desfeita. O tipo deixará de estar disponível para novas refeições."
        loading={deletion.deleting}
        onConfirm={deletion.confirm}
        onCancel={deletion.cancel}
      />
    </section>
  );
}

type MealTypeSectionProps = {
  title: string;
  children: ReactNode;
};

function MealTypeSection({ title, children }: MealTypeSectionProps) {
  const titleId = useId();
  return (
    <Card role="region" aria-labelledby={titleId} padded={false}>
      <div className={styles.sectionHeader}>
        <CardHeader title={title} titleId={titleId} />
      </div>
      {children}
    </Card>
  );
}
