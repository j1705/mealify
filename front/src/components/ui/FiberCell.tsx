import table from "./Table.module.css";
import { formatOptionalGrams } from "../../utils/nutrition";

const LABEL = "Fibras";
const SHORT_LABEL = "F";

export function FiberHeader() {
  return (
    <th scope="col" className={table.numeric}>
      <span className={[table.dot, table.fiber].join(" ")} aria-hidden="true" />
      {LABEL}
    </th>
  );
}

export function FiberCell({ fiber }: { fiber: number | null }) {
  const grams = formatOptionalGrams(fiber);
  return (
    <td
      className={[table.numeric, table.macro, table.fiber].join(" ")}
      aria-label={`${LABEL} ${fiber === null ? "sem informação" : grams}`}
    >
      <span className={table.cardOnly} aria-hidden="true">
        {SHORT_LABEL}
      </span>
      {grams}
    </td>
  );
}
