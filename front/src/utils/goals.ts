import type { GoalKind, Goals } from "../types/Goals";
import { parseDecimal } from "./decimal";
import { formatNumber, KCAL_PER_GRAM } from "./nutrition";

export const CALORIES_GOAL_MAX = 20000;
export const GRAMS_GOAL_MAX = 2000;
export const GOALS_MISMATCH_TOLERANCE = 0.1;

export type GoalProgress = { percent: number; isOver: boolean; excess: number };

export function goalProgress(value: number, goal: number): GoalProgress {
  const isOver = value > goal;
  return {
    percent: Math.round((value / goal) * 100),
    isOver,
    excess: isOver ? value - goal : 0,
  };
}

export function isMinimumGoal(kind: GoalKind): boolean {
  return kind === "fiber";
}

export function macroGoalsCalories({ protein, carbohydrate, fat }: Goals): number | null {
  if (protein === null || carbohydrate === null || fat === null) return null;
  return (
    protein * KCAL_PER_GRAM.protein +
    carbohydrate * KCAL_PER_GRAM.carbohydrate +
    fat * KCAL_PER_GRAM.fat
  );
}

export function goalsMismatch(goals: Goals): boolean {
  const fromMacros = macroGoalsCalories(goals);
  if (fromMacros === null || goals.calories === null) return false;
  return Math.abs(fromMacros - goals.calories) / goals.calories > GOALS_MISMATCH_TOLERANCE;
}

export function goalUnit(kind: GoalKind): string {
  return kind === "calories" ? "kcal" : "g";
}

function goalMax(kind: GoalKind): number {
  return kind === "calories" ? CALORIES_GOAL_MAX : GRAMS_GOAL_MAX;
}

export function validateGoal(text: string, kind: GoalKind): string | undefined {
  if (text === "") return undefined;
  const goal = parseDecimal(text);
  if (goal === null) return "Informe um número válido.";
  if (goal <= 0) return "A meta deve ser maior que 0.";
  if (goal > goalMax(kind))
    return `A meta deve ser de no máximo ${goalMax(kind)} ${goalUnit(kind)}.`;
  return undefined;
}

export function formatGoalAmount(amount: number, kind: GoalKind): string {
  const value = kind === "calories" ? String(Math.round(amount)) : formatNumber(amount);
  return `${value} ${goalUnit(kind)}`;
}

export function goalProgressLabel(value: number, goal: number, kind: GoalKind): string {
  if (isMinimumGoal(kind) && value >= goal) return "Meta atingida";
  const { percent, isOver, excess } = goalProgress(value, goal);
  if (isOver) return `${formatGoalAmount(excess, kind)} acima da meta`;
  return `${percent}% de ${formatGoalAmount(goal, kind)}`;
}
