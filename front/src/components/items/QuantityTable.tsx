import type { ReactNode } from "react";
import styles from "./QuantityTable.module.css";
import table from "../ui/Table.module.css";
import type { MacroTotals } from "../../utils/nutrition";
import { formatGrams, formatKcal } from "../../utils/nutrition";
import { decimalInputProps } from "../ui/decimalInputProps";
import { TrashIcon } from "../ui/icons";
import { isValidQuantityText } from "./itemQuantityDraft";
import { QUANTITY_COLUMN } from "./quantityColumns";

type QuantityTableProps = { removable?: boolean; children: ReactNode };

export function QuantityTable({ removable = false, children }: QuantityTableProps) {
  return (
    <table className={[table.table, table.stacked].join(" ")}>
      <thead>
        <tr>
          <th>{QUANTITY_COLUMN.item}</th>
          <th>{QUANTITY_COLUMN.quantity}</th>
          <th className={table.numeric}>{QUANTITY_COLUMN.calories}</th>
          <th className={table.numeric}>{QUANTITY_COLUMN.macros}</th>
          <th className={table.numeric}>{QUANTITY_COLUMN.fiber}</th>
          {removable && <th />}
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  );
}

type QuantityRowProps = {
  name: ReactNode;
  quantity: ReactNode;
  totals: MacroTotals;
  fiber: string;
  nested?: boolean;
  actions?: ReactNode;
};

export function QuantityRow({
  name,
  quantity,
  totals,
  fiber,
  nested = false,
  actions,
}: QuantityRowProps) {
  const nutrientCell = [table.numeric, styles.nutrient].join(" ");
  return (
    <tr className={nested ? styles.nested : undefined}>
      <td className={[table.name, styles.name].join(" ")} data-label={QUANTITY_COLUMN.item}>
        {name}
      </td>
      <td data-label={QUANTITY_COLUMN.quantity}>{quantity}</td>
      <td className={nutrientCell} data-label={QUANTITY_COLUMN.calories}>
        {formatKcal(totals.calories)}
      </td>
      <td className={nutrientCell} data-label={QUANTITY_COLUMN.macros}>
        {formatGrams(totals.protein)} / {formatGrams(totals.carbohydrate)} /{" "}
        {formatGrams(totals.fat)}
      </td>
      <td className={nutrientCell} data-label={QUANTITY_COLUMN.fiber}>
        {fiber}
      </td>
      {actions && <td className={table.actionsCell}>{actions}</td>}
    </tr>
  );
}

type QuantityInputProps = {
  label: string;
  text: string;
  unit: string;
  highlightInvalid: boolean;
  autoFocus?: boolean;
  onChange: (text: string) => void;
};

export function QuantityInput({
  label,
  text,
  unit,
  highlightInvalid,
  autoFocus,
  onChange,
}: QuantityInputProps) {
  const invalid = highlightInvalid && !isValidQuantityText(text);
  return (
    <div className={styles.quantityCell}>
      <input
        className={[styles.quantityInput, invalid ? styles.quantityInputInvalid : ""].join(" ")}
        aria-invalid={invalid}
        aria-label={label}
        autoFocus={autoFocus}
        {...decimalInputProps(text, onChange)}
      />
      <span className={styles.unitLabel}>{unit}</span>
    </div>
  );
}

export function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      className={[table.actionButton, table.deleteButton].join(" ")}
      onClick={onClick}
      aria-label={`Remover ${label}`}
    >
      <TrashIcon size={16} />
    </button>
  );
}
