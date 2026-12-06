import { useId, type ReactNode } from "react";
import styles from "./TagsPage.module.css";
import CustomTagsTable from "../../components/tags/CustomTagsTable";
import SystemTagList from "../../components/tags/SystemTagList";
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
import { deleteTag, listTags, updateTag } from "../../services/tagService";
import type { Tag } from "../../types/Tag";

export default function TagsPage() {
  const { data: tags, error, reload } = useAsync(listTags);

  const deletion = useDeleteConfirmation<Tag>({
    remove: (tag) => deleteTag(tag.id),
    successMessage: "Tipo excluído com sucesso.",
    fallbackErrorMessage: "Não foi possível excluir o tipo",
    onDeleted: reload,
  });

  async function rename(tag: Tag, name: string) {
    await updateTag(tag.id, name);
    reload();
  }

  const customTags = tags?.filter((tag) => !tag.system) ?? [];
  const systemTags = tags?.filter((tag) => tag.system) ?? [];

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

      {!error && !tags && (
        <Card>
          <SkeletonRows rows={4} height={20} />
        </Card>
      )}

      {!error && tags && (
        <div className={styles.sections}>
          <TagSection title="Seus tipos">
            {customTags.length === 0 ? (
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
              <CustomTagsTable tags={customTags} onRename={rename} onDelete={deletion.ask} />
            )}
          </TagSection>

          <TagSection title="Tipos do sistema">
            <div className={styles.sectionBody}>
              <SystemTagList tags={systemTags} />
            </div>
          </TagSection>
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

type TagSectionProps = {
  title: string;
  children: ReactNode;
};

function TagSection({ title, children }: TagSectionProps) {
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
