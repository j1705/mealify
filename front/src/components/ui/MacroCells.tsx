import table from "./Table.module.css";
import type { Macronutrients } from "../../types/Nutrition";
import { formatGrams } from "../../utils/nutrition";

const MACROS = [
  { key: "protein", label: "Proteínas", shortLabel: "P", className: table.protein },
  { key: "carbohydrate", label: "Carboidratos", shortLabel: "C", className: table.carb },
  { key: "fat", label: "Gorduras", shortLabel: "G", className: table.fat },
] as const;

export function MacroHeaders() {
  return MACROS.map(({ key, label, className }) => (
    <th key={key} scope="col" className={table.numeric}>
      <span className={[table.dot, className].join(" ")} aria-hidden="true" />
      {label}
    </th>
  ));
}

export function MacroCells({ macronutrients }: { macronutrients: Macronutrients }) {
  return MACROS.map(({ key, label, shortLabel, className }) => {
    const grams = formatGrams(macronutrients[key]);
    return (
      <td
        key={key}
        className={[table.numeric, table.macro, className].join(" ")}
        aria-label={`${label} ${grams}`}
      >
        <span className={table.cardOnly} aria-hidden="true">
          {shortLabel}
        </span>
        {grams}
      </td>
    );
  });
}
