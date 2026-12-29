import { useState } from "react";
import listStyles from "../ListPage.module.css";
import { useDeleteConfirmation } from "../../hooks/useDeleteConfirmation";
import RecipesTable from "../../components/recipes/RecipesTable";
import { deleteRecipe } from "../../services/recipeService";
import { MAX_SEARCH_LENGTH } from "../../utils/validation";
import type { Recipe } from "../../types/Recipe";
import PageHeader from "../../components/ui/PageHeader";
import Toolbar from "../../components/ui/Toolbar";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Alert from "../../components/ui/Alert";
import EmptyState from "../../components/ui/EmptyState";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import Pagination from "../../components/ui/Pagination";
import { SkeletonRows } from "../../components/ui/Skeleton";
import { RecipesIcon, PlusIcon, SearchIcon } from "../../components/ui/icons";
import { useRecipeList } from "../../hooks/useRecipeList";
const PAGE_SIZE = 8;

export default function RecipesPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const {
    items: recipes,
    total,
    totalPages,
    searchedTerm,
    error,
    reload,
  } = useRecipeList({
    search,
    page,
    limit: PAGE_SIZE,
  });
  const firstLoad = searchedTerm === null;

  function handleSearchChange(value: string) {
    setSearch(value);
    setPage(1);
  }

  const deletion = useDeleteConfirmation<Recipe>({
    remove: (recipe) => deleteRecipe(recipe.id),
    successMessage: "Receita excluída com sucesso.",
    fallbackErrorMessage: "Não foi possível excluir a receita",
    onDeleted: () => {
      const deletedOnlyRecipeOfLaterPage = recipes.length === 1 && page > 1;
      if (deletedOnlyRecipeOfLaterPage) setPage(page - 1);
      else reload();
    },
  });

  const isBaseEmpty = searchedTerm === "" && total === 0;
  const hasResults = recipes.length > 0;

  return (
    <section>
      <PageHeader
        title="Receitas"
        subtitle="Junte os itens que você costuma usar juntos."
        actions={
          <Button to="/recipes/new" leftIcon={<PlusIcon size={16} />}>
            Nova receita
          </Button>
        }
      />

      {(!isBaseEmpty || search !== "") && (
        <Toolbar
          searchValue={search}
          onSearchChange={handleSearchChange}
          searchPlaceholder="Buscar receita..."
          searchMaxLength={MAX_SEARCH_LENGTH}
        />
      )}

      <Card padded={false}>
        {firstLoad && <SkeletonRows rows={5} height={20} padded />}

        {!firstLoad && error && (
          <div className={listStyles.cardMessage}>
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
          </div>
        )}

        {!firstLoad && !error && isBaseEmpty && (
          <EmptyState
            icon={<RecipesIcon size={26} />}
            title="Nenhuma receita cadastrada"
            description="Crie a primeira com os itens que você costuma usar juntos, como os de um sanduíche."
            action={
              <Button to="/recipes/new" leftIcon={<PlusIcon size={16} />}>
                Nova receita
              </Button>
            }
          />
        )}

        {!firstLoad && !error && !isBaseEmpty && !hasResults && (
          <EmptyState
            icon={<SearchIcon size={26} />}
            title="Nenhuma receita encontrada"
            description="Tente ajustar a busca ou crie uma nova receita."
            action={
              <Button variant="secondary" onClick={() => handleSearchChange("")}>
                Limpar busca
              </Button>
            }
          />
        )}

        {!firstLoad && !error && hasResults && (
          <>
            <RecipesTable recipes={recipes} onDelete={deletion.ask} />
            <div className={listStyles.cardFooter}>
              <Pagination
                page={page}
                pageCount={totalPages}
                totalItems={total}
                pageSize={PAGE_SIZE}
                onPageChange={setPage}
              />
            </div>
          </>
        )}
      </Card>

      <ConfirmDialog
        open={deletion.target !== null}
        title={`Excluir "${deletion.target?.name}"?`}
        description="Essa ação não pode ser desfeita."
        loading={deletion.deleting}
        onConfirm={deletion.confirm}
        onCancel={deletion.cancel}
      />
    </section>
  );
}
