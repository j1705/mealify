import styles from "./NutritionSummary.module.css";
import type { FiberTotal } from "../../types/Nutrition";
import { formatFiber } from "../../utils/fiber";
import type { MacroTotals } from "../../utils/nutrition";
import { formatGrams, formatKcal } from "../../utils/nutrition";

type NutritionSummaryProps = {
  totals: MacroTotals;
  fiber: FiberTotal;
  title: string;
  note?: string;
};

export default function NutritionSummary({ totals, fiber, title, note }: NutritionSummaryProps) {
  return (
    <div className={styles.bar} role="group" aria-label={title}>
      <div>
        <span className={styles.label}>{title}</span>
        <div className={styles.kcal}>{formatKcal(totals.calories)}</div>
        {note && <span className={styles.note}>{note}</span>}
      </div>
      <div className={styles.macros}>
        <div className={styles.macro}>
          <span className={styles.macroLabel}>
            <span className={`${styles.macroDot} ${styles.protein}`} />
            Proteínas
          </span>
          <span className={styles.macroValue}>{formatGrams(totals.protein)}</span>
        </div>
        <div className={styles.macro}>
          <span className={styles.macroLabel}>
            <span className={`${styles.macroDot} ${styles.carbohydrate}`} />
            Carboidratos
          </span>
          <span className={styles.macroValue}>{formatGrams(totals.carbohydrate)}</span>
        </div>
        <div className={styles.macro}>
          <span className={styles.macroLabel}>
            <span className={`${styles.macroDot} ${styles.fat}`} />
            Gorduras
          </span>
          <span className={styles.macroValue}>{formatGrams(totals.fat)}</span>
        </div>
        <div className={styles.macro}>
          <span className={styles.macroLabel}>
            <span className={`${styles.macroDot} ${styles.fiber}`} />
            Fibras
          </span>
          <span className={styles.macroValue}>{formatFiber(fiber)}</span>
        </div>
      </div>
    </div>
  );
}
