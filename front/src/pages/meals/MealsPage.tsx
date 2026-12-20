import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import listStyles from "../ListPage.module.css";
import styles from "./MealsPage.module.css";
import MealsTable from "../../components/meals/MealsTable";
import { DATE_PARAM, useDateParam } from "../../hooks/useDateParam";
import { useDeleteConfirmation } from "../../hooks/useDeleteConfirmation";
import { usePagedList, type PagedQuery } from "../../hooks/usePagedList";
import { useMealTypes } from "../../hooks/useMealTypes";
import { deleteMeal, listMeals } from "../../services/mealService";
import type { Meal } from "../../types/Meal";
import PageHeader from "../../components/ui/PageHeader";
import Toolbar from "../../components/ui/Toolbar";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Alert from "../../components/ui/Alert";
import EmptyState from "../../components/ui/EmptyState";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import Pagination from "../../components/ui/Pagination";
import Select from "../../components/ui/Select";
import { SkeletonRows } from "../../components/ui/Skeleton";
import { CloseIcon, MealsIcon, PlusIcon, SearchIcon } from "../../components/ui/icons";
import { formatDateBR } from "../../utils/date";

const PAGE_SIZE = 8;
const ALL_MEAL_TYPES_OPTION = "";

type MealTypeFilter = number | undefined;

type MealFilter = { mealTypeId: MealTypeFilter; date: string | undefined };

function listFilteredMeals({ filter, ...paging }: PagedQuery<MealFilter>, signal: AbortSignal) {
  return listMeals({ ...filter, ...paging }, signal);
}

function isUnfiltered(filter: MealFilter) {
  return filter.mealTypeId === undefined && filter.date === undefined;
}

export default function MealsPage() {
  const date = useDateParam();
  const [, setSearchParams] = useSearchParams();
  const [mealTypeFilter, setMealTypeFilter] = useState<MealTypeFilter>(undefined);
  const [paging, setPaging] = useState({ date, page: 1 });
  const page = paging.date === date ? paging.page : 1;
  const { mealTypes } = useMealTypes();
  const filter = useMemo<MealFilter>(
    () => ({ mealTypeId: mealTypeFilter, date }),
    [mealTypeFilter, date],
  );

  const {
    items: meals,
    total,
    totalPages,
    loadedFilter,
    error,
    reload,
  } = usePagedList(listFilteredMeals, { filter, page, limit: PAGE_SIZE });
  const firstLoad = loadedFilter === null;

  function setPage(nextPage: number) {
    setPaging({ date, page: nextPage });
  }

  function filterByMealType(mealTypeId: MealTypeFilter) {
    setMealTypeFilter(mealTypeId);
    setPage(1);
  }

  function removeDayFilter() {
    setSearchParams((params) => {
      params.delete(DATE_PARAM);
      return params;
    });
  }

  function clearFilters() {
    filterByMealType(undefined);
    removeDayFilter();
  }

  const deletion = useDeleteConfirmation<Meal>({
    remove: (meal) => deleteMeal(meal.id),
    successMessage: "Refeição excluída com sucesso.",
    fallbackErrorMessage: "Não foi possível excluir a refeição",
    onDeleted: () => {
      const deletedOnlyMealOfLaterPage = meals.length === 1 && page > 1;
      if (deletedOnlyMealOfLaterPage) setPage(page - 1);
      else reload();
    },
  });

  const isBaseEmpty = loadedFilter !== null && isUnfiltered(loadedFilter) && total === 0;
  const hasResults = meals.length > 0;

  return (
    <section>
      <PageHeader
        title="Refeições"
        subtitle="Gerencie suas refeições e acompanhe sua nutrição."
        actions={
          <Button to="/meals/new" leftIcon={<PlusIcon size={16} />}>
            Nova refeição
          </Button>
        }
      />

      {(!isBaseEmpty || !isUnfiltered(filter)) && (
        <Toolbar>
          {date && (
            <span className={styles.dayFilter}>
              <span>{`Dia ${formatDateBR(date)}`}</span>
              <button
                type="button"
                className={styles.removeDayFilter}
                aria-label="Remover filtro do dia"
                onClick={removeDayFilter}
              >
                <CloseIcon size={14} />
              </button>
            </span>
          )}
          <Select
            aria-label="Filtrar por tipo"
            value={mealTypeFilter === undefined ? ALL_MEAL_TYPES_OPTION : String(mealTypeFilter)}
            onChange={(e) =>
              filterByMealType(
                e.target.value === ALL_MEAL_TYPES_OPTION ? undefined : Number(e.target.value),
              )
            }
          >
            <option value={ALL_MEAL_TYPES_OPTION}>Todos os tipos</option>
            {mealTypes.map((mealType) => (
              <option key={mealType.id} value={String(mealType.id)}>
                {mealType.name}
              </option>
            ))}
          </Select>
        </Toolbar>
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
            icon={<MealsIcon size={26} />}
            title="Nenhuma refeição cadastrada"
            description="Registre sua primeira refeição para acompanhar as calorias e macros do dia."
            action={
              <Button to="/meals/new" leftIcon={<PlusIcon size={16} />}>
                Nova refeição
              </Button>
            }
          />
        )}

        {!firstLoad && !error && !isBaseEmpty && !hasResults && (
          <EmptyState
            icon={<SearchIcon size={26} />}
            title="Nenhuma refeição encontrada"
            description="Tente outro filtro ou registre uma nova refeição."
            action={
              <Button variant="secondary" onClick={clearFilters}>
                Limpar filtros
              </Button>
            }
          />
        )}

        {!firstLoad && !error && hasResults && (
          <>
            <MealsTable meals={meals} onDelete={deletion.ask} />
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
        title={`Excluir "${deletion.target?.mealType.name}"?`}
        description="Essa ação não pode ser desfeita."
        loading={deletion.deleting}
        onConfirm={deletion.confirm}
        onCancel={deletion.cancel}
      />
    </section>
  );
}
