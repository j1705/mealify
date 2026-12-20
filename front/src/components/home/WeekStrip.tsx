import type { ChangeEvent } from "react";
import styles from "./WeekStrip.module.css";
import Card from "../ui/Card";
import { ChevronLeftIcon, ChevronRightIcon } from "../ui/icons";
import type { DailyTotals } from "../../types/Meal";
import {
  addDays,
  formatWeekRange,
  isISODate,
  relativeDayLabel,
  shortWeekday,
  weekDays,
} from "../../utils/date";
import { formatGoalAmount, goalProgress } from "../../utils/goals";
import { formatKcal } from "../../utils/nutrition";

const DAYS_PER_WEEK = 7;

type WeekStripProps = {
  weekStart: string;
  selectedDate: string;
  today: string;
  days: DailyTotals[] | undefined;
  calorieGoal: number | null;
  onSelectDate: (date: string) => void;
  onShowWeek: (weekStart: string) => void;
};

const NO_VALUE = "—";
const FULL = 100;

function caloriesLabel(totals: DailyTotals | undefined, isFuture: boolean): string | undefined {
  if (isFuture) return "dia futuro";
  if (!totals) return undefined;
  return totals.mealCount > 0 ? formatKcal(totals.calories) : "sem registro";
}

function goalLabel(calories: number, calorieGoal: number): string {
  const { percent, isOver, excess } = goalProgress(calories, calorieGoal);
  return isOver ? `${formatGoalAmount(excess, "calories")} acima da meta` : `${percent}% da meta`;
}

function dayAccessibleLabel(
  dayName: string,
  totals: DailyTotals | undefined,
  isFuture: boolean,
  calorieGoal: number | null,
): string {
  const calories = caloriesLabel(totals, isFuture);
  if (!calories) return dayName;
  const hasMeals = !!totals && totals.mealCount > 0;
  if (!hasMeals || calorieGoal === null) return `${dayName}: ${calories}`;
  return `${dayName}: ${calories}, ${goalLabel(totals.calories, calorieGoal)}`;
}

function caloriesShortLabel(totals: DailyTotals | undefined, isFuture: boolean): string {
  if (isFuture || !totals || totals.mealCount === 0) return NO_VALUE;
  return String(Math.round(totals.calories));
}

export default function WeekStrip({
  weekStart,
  selectedDate,
  today,
  days,
  calorieGoal,
  onSelectDate,
  onShowWeek,
}: WeekStripProps) {
  const nextWeek = addDays(weekStart, DAYS_PER_WEEK);
  const totalsByDate = new Map(days?.map((totals) => [totals.date, totals]));

  function chooseTypedDate(event: ChangeEvent<HTMLInputElement>) {
    const date = event.target.value;
    if (isISODate(date) && date <= today) onSelectDate(date);
  }

  return (
    <Card className={styles.strip}>
      <div className={styles.top}>
        <div className={styles.navigation}>
          <button
            type="button"
            className={styles.arrow}
            aria-label="Semana anterior"
            onClick={() => onShowWeek(addDays(weekStart, -DAYS_PER_WEEK))}
          >
            <ChevronLeftIcon size={16} />
          </button>
          <strong className={styles.range}>{formatWeekRange(weekStart)}</strong>
          <button
            type="button"
            className={styles.arrow}
            aria-label="Próxima semana"
            disabled={nextWeek > today}
            onClick={() => onShowWeek(nextWeek)}
          >
            <ChevronRightIcon size={16} />
          </button>
        </div>
        <div className={styles.actions}>
          {selectedDate !== today && (
            <button
              type="button"
              className={styles.backToToday}
              onClick={() => onSelectDate(today)}
            >
              Voltar para hoje
            </button>
          )}
          <input
            type="date"
            className={styles.dateField}
            aria-label="Escolher uma data"
            value={selectedDate}
            max={today}
            onChange={chooseTypedDate}
          />
        </div>
      </div>

      <div className={styles.days} role="group" aria-label="Dias da semana">
        {weekDays(weekStart).map((date) => {
          const isFuture = date > today;
          const totals = totalsByDate.get(date);
          const calories = caloriesLabel(totals, isFuture);
          const hasMeals = !!totals && totals.mealCount > 0;
          const progress =
            hasMeals && calorieGoal !== null ? goalProgress(totals.calories, calorieGoal) : null;
          const dayLabel = dayAccessibleLabel(
            relativeDayLabel(date, today),
            totals,
            isFuture,
            calorieGoal,
          );
          const classes = [
            styles.day,
            date === today ? styles.today : "",
            date === selectedDate ? styles.selected : "",
          ]
            .filter(Boolean)
            .join(" ");
          return (
            <button
              key={date}
              type="button"
              className={classes}
              aria-pressed={date === selectedDate}
              aria-label={dayLabel}
              disabled={isFuture}
              onClick={() => onSelectDate(date)}
            >
              <span className={styles.weekday}>{date === today ? "hoje" : shortWeekday(date)}</span>
              <span className={styles.dayNumber}>{Number(date.slice(-2))}</span>
              <span className={styles.calories} aria-hidden="true">
                <span className={styles.caloriesLong}>
                  {isFuture ? NO_VALUE : (calories ?? " ")}
                </span>
                <span className={styles.caloriesShort}>{caloriesShortLabel(totals, isFuture)}</span>
              </span>
              {calorieGoal !== null && (
                <span
                  className={[styles.goalBar, progress?.isOver ? styles.goalBarOver : ""].join(" ")}
                  aria-hidden="true"
                >
                  <span style={{ width: `${Math.min(progress?.percent ?? 0, FULL)}%` }} />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </Card>
  );
}
