import styles from "./GoalProgress.module.css";
import type { GoalKind } from "../../types/Goals";
import { goalProgress, goalProgressLabel, isMinimumGoal } from "../../utils/goals";

const FULL = 100;

type GoalProgressProps = {
  value: number | null;
  goal: number | null;
  kind: GoalKind;
  color: string;
};

export default function GoalProgress({ value, goal, kind, color }: GoalProgressProps) {
  if (goal === null) return <EmptyProgress label="Sem meta" />;
  if (value === null) return <EmptyProgress label="Sem informação" />;

  const { percent, isOver } = goalProgress(value, goal);
  const isExceeded = isOver && !isMinimumGoal(kind);
  const filled = Math.min(percent, FULL);
  const label = goalProgressLabel(value, goal, kind);

  return (
    <div className={[styles.progress, isExceeded ? styles.over : ""].join(" ")}>
      <span
        className={styles.track}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={FULL}
        aria-valuenow={filled}
        aria-valuetext={label}
      >
        <span
          className={styles.fill}
          style={{ width: `${filled}%`, background: isExceeded ? undefined : color }}
        />
      </span>
      <span className={styles.label}>{label}</span>
    </div>
  );
}

function EmptyProgress({ label }: { label: string }) {
  return (
    <div className={styles.progress}>
      <span className={styles.track} />
      <span className={styles.label}>{label}</span>
    </div>
  );
}
