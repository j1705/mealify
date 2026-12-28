import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import styles from "./HomePage.module.css";
import { useGoals } from "../hooks/useGoals";
import { useHomeSummary } from "../hooks/useHomeSummary";
import { useSelectedDate } from "../hooks/useSelectedDate";
import { useWeekTotals } from "../hooks/useWeekTotals";
import { useAuth } from "../components/auth/authContext";
import PageHeader from "../components/ui/PageHeader";
import Card, { CardHeader } from "../components/ui/Card";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import Alert from "../components/ui/Alert";
import { Skeleton } from "../components/ui/Skeleton";
import MacroDonut from "../components/meals/MacroDonut";
import MacroStatCards from "../components/meals/MacroStatCards";
import DayMealsList from "../components/home/DayMealsList";
import WeekStrip from "../components/home/WeekStrip";
import GoalsDialog from "../components/goals/GoalsDialog";
import type { Goals } from "../types/Goals";
import { macroPercentages, macroSegments } from "../utils/nutrition";
import {
  addDays,
  formatDayMonthBR,
  formatLongDayBR,
  formatTodayLongBR,
  relativeDayLabel,
  startOfWeek,
} from "../utils/date";
import { firstName, greeting } from "../utils/greeting";
import { ChevronRightIcon, FlameIcon, ItemsIcon, PlusIcon } from "../components/ui/icons";

function daySubtitle(date: string, today: string): string {
  if (date === today) {
    return `Aqui está um resumo da sua alimentação de hoje · ${formatTodayLongBR()}`;
  }
  if (date === addDays(today, -1)) return `Resumo de ontem · ${formatLongDayBR(date)}`;
  return `Resumo de ${formatLongDayBR(date)}`;
}

export default function HomePage() {
  const { user } = useAuth();
  const { today, selectedDate, selectDate } = useSelectedDate();
  const [shownWeek, setShownWeek] = useState({
    forDate: selectedDate,
    weekStart: startOfWeek(selectedDate),
  });
  const weekStart =
    shownWeek.forDate === selectedDate ? shownWeek.weekStart : startOfWeek(selectedDate);
  const week = useWeekTotals(weekStart);
  const {
    dayMealCount,
    dayTotals,
    dayFiber,
    dayMeals,
    mostUsedItems,
    itemCount,
    loading: isLoading,
    error,
  } = useHomeSummary(selectedDate);

  const goals = useGoals();
  const [editingGoals, setEditingGoals] = useState(false);
  const shownGoals = goals.loading ? undefined : goals.goals;
  const hasAnyGoal = Object.values(goals.goals).some((goal) => goal !== null);

  const percentages = useMemo(() => macroPercentages(dayTotals), [dayTotals]);

  const isToday = selectedDate === today;
  const hasDayMeals = dayMealCount > 0;
  const dayLabel = relativeDayLabel(selectedDate, today);
  const newMealPath = isToday ? "/meals/new" : `/meals/new?date=${selectedDate}`;
  const loadError = error ?? week.error ?? goals.error;

  function showWeek(nextWeekStart: string) {
    setShownWeek({ forDate: selectedDate, weekStart: nextWeekStart });
  }

  async function saveGoals(nextGoals: Goals) {
    if (await goals.saveGoals(nextGoals)) setEditingGoals(false);
  }

  function cancelGoalsEdit() {
    goals.clearSaveError();
    setEditingGoals(false);
  }

  return (
    <section>
      <div className={styles.header}>
        <PageHeader
          title={user ? greeting(new Date().getHours(), firstName(user.name)) : ""}
          subtitle={daySubtitle(selectedDate, today)}
        />
      </div>

      {loadError && (
        <div className={styles.loadError}>
          <Alert variant="error" title="Não foi possível carregar seus dados">
            {loadError}
          </Alert>
        </div>
      )}

      <WeekStrip
        weekStart={weekStart}
        selectedDate={selectedDate}
        today={today}
        days={week.days}
        calorieGoal={shownGoals?.calories ?? null}
        onSelectDate={selectDate}
        onShowWeek={showWeek}
      />

      <div className={styles.goalsHeader}>
        <h2 className={styles.goalsTitle}>Metas diárias</h2>
        <button
          type="button"
          className={styles.editGoals}
          onClick={() => setEditingGoals(true)}
          disabled={goals.loading}
        >
          {hasAnyGoal ? "Editar metas" : "Definir metas"}
        </button>
      </div>

      {isLoading ? (
        <div className={styles.statsGrid}>
          {Array.from({ length: 5 }).map((_, index) => (
            <Card key={index}>
              <Skeleton height={48} />
            </Card>
          ))}
        </div>
      ) : (
        <div className={styles.statsGrid}>
          <MacroStatCards
            totals={dayTotals}
            fiber={dayFiber}
            caloriesLabel={isToday ? "Total de calorias" : "Calorias no dia"}
            caloriesHint={
              hasDayMeals ? undefined : `Nenhuma refeição ${isToday ? "hoje" : "neste dia"}`
            }
            goals={shownGoals}
          />
        </div>
      )}

      <div className={styles.grid2}>
        <Card>
          <CardHeader title="Distribuição dos macros" />
          {!isLoading && hasDayMeals && dayTotals.calories > 0 ? (
            <MacroDonut
              centerValue={String(Math.round(dayTotals.calories))}
              centerLabel="kcal"
              segments={macroSegments(percentages)}
            />
          ) : (
            <EmptyState
              icon={<FlameIcon size={24} />}
              title={`Sem dados para ${dayLabel}`}
              description="Registre uma refeição para ver a distribuição de macros do dia."
            />
          )}
        </Card>

        <Card>
          <CardHeader
            title={isToday ? "Refeições de hoje" : `Refeições de ${formatDayMonthBR(selectedDate)}`}
            action={
              <Link to={`/meals?date=${selectedDate}`} className={styles.viewAll}>
                Ver no histórico <ChevronRightIcon size={14} />
              </Link>
            }
          />
          {isLoading ? (
            <Skeleton height={96} />
          ) : (
            <DayMealsList meals={dayMeals} date={selectedDate} isToday={isToday} />
          )}
        </Card>
      </div>

      <div className={styles.grid2}>
        <Card>
          <CardHeader title="Itens mais utilizados" />
          {mostUsedItems.length > 0 ? (
            <div className={styles.usedItems}>
              {mostUsedItems.map(({ id, name, mealCount }) => (
                <div key={id} className={styles.usedItemRow}>
                  <span className={styles.usedItemName}>{name}</span>
                  <span className={styles.usedItemCount}>{mealCount}x</span>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<ItemsIcon size={24} />}
              title="Ainda sem histórico"
              description="Os itens mais usados aparecerão aqui conforme você registra refeições."
            />
          )}
        </Card>

        <Card>
          <CardHeader title="Ações rápidas" />
          <div className={styles.quickActions}>
            <Button to={newMealPath} fullWidth leftIcon={<PlusIcon size={16} />}>
              Nova refeição
            </Button>
            <Button to="/items/new" variant="secondary" fullWidth leftIcon={<PlusIcon size={16} />}>
              Novo item
            </Button>
          </div>
        </Card>
      </div>

      {editingGoals && (
        <GoalsDialog
          goals={goals.goals}
          saving={goals.saving}
          error={goals.saveError}
          onSave={saveGoals}
          onCancel={cancelGoalsEdit}
        />
      )}

      {!isLoading && itemCount === 0 && (
        <Alert variant="info" title="Sua base de itens está vazia">
          Cadastre alimentos e ingredientes em Itens antes de montar suas refeições.
        </Alert>
      )}
    </section>
  );
}
