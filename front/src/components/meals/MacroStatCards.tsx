import type { ComponentType } from "react";
import StatCard from "../ui/StatCard";
import GoalProgress from "../goals/GoalProgress";
import { CarbIcon, FatIcon, FiberIcon, FlameIcon, ProteinIcon } from "../ui/icons";
import type { Goals } from "../../types/Goals";
import type { FiberTotal } from "../../types/Nutrition";
import { missingFiberHint } from "../../utils/fiber";
import { formatNumber, UNKNOWN_AMOUNT, type MacroTotals } from "../../utils/nutrition";

type MacroKind = "protein" | "carbohydrate" | "fat";

type MacroCard = {
  kind: MacroKind;
  label: string;
  Icon: ComponentType<{ size?: number }>;
  color: string;
  background: string;
};

const MACRO_CARDS: MacroCard[] = [
  {
    kind: "protein",
    label: "Proteínas",
    Icon: ProteinIcon,
    color: "var(--color-protein)",
    background: "var(--color-protein-bg)",
  },
  {
    kind: "carbohydrate",
    label: "Carboidratos",
    Icon: CarbIcon,
    color: "var(--color-carb)",
    background: "var(--color-carb-bg)",
  },
  {
    kind: "fat",
    label: "Gorduras",
    Icon: FatIcon,
    color: "var(--color-fat)",
    background: "var(--color-fat-bg)",
  },
];

const CALORIES_COLOR = "var(--color-calories)";
const FIBER_COLOR = "var(--color-fiber)";

type MacroStatCardsProps = {
  totals: MacroTotals;
  fiber: FiberTotal;
  caloriesLabel: string;
  caloriesHint?: string;
  goals?: Goals;
};

export default function MacroStatCards({
  totals,
  fiber,
  caloriesLabel,
  caloriesHint,
  goals,
}: MacroStatCardsProps) {
  return (
    <>
      <StatCard
        icon={<FlameIcon size={20} />}
        iconColor={CALORIES_COLOR}
        iconBg="var(--color-calories-bg)"
        label={caloriesLabel}
        value={String(Math.round(totals.calories))}
        unit="kcal"
        hint={caloriesHint}
        footer={
          goals && (
            <GoalProgress
              value={totals.calories}
              goal={goals.calories}
              kind="calories"
              color={CALORIES_COLOR}
            />
          )
        }
      />
      {MACRO_CARDS.map(({ kind, label, Icon, color, background }) => (
        <StatCard
          key={kind}
          icon={<Icon size={20} />}
          iconColor={color}
          iconBg={background}
          label={label}
          value={formatNumber(totals[kind])}
          unit="g"
          footer={
            goals && (
              <GoalProgress value={totals[kind]} goal={goals[kind]} kind={kind} color={color} />
            )
          }
        />
      ))}
      <StatCard
        icon={<FiberIcon size={20} />}
        iconColor={FIBER_COLOR}
        iconBg="var(--color-fiber-bg)"
        label="Fibras"
        value={fiber.amount === null ? UNKNOWN_AMOUNT : formatNumber(fiber.amount)}
        unit={fiber.amount === null ? undefined : "g"}
        hint={missingFiberHint(fiber)}
        footer={
          goals && (
            <GoalProgress
              value={fiber.amount}
              goal={goals.fiber}
              kind="fiber"
              color={FIBER_COLOR}
            />
          )
        }
      />
    </>
  );
}
