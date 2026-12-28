import table from "./Table.module.css";
import type { FiberTotal } from "../../types/Nutrition";
import { describeFiber, formatFiber } from "../../utils/fiber";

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

export function FiberCell({ fiber }: { fiber: FiberTotal }) {
  return (
    <td
      className={[table.numeric, table.macro, table.fiber].join(" ")}
      aria-label={`${LABEL} ${describeFiber(fiber)}`}
    >
      <span className={table.cardOnly} aria-hidden="true">
        {SHORT_LABEL}
      </span>
      {formatFiber(fiber)}
    </td>
  );
}
