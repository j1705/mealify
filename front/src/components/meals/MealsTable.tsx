import { Link } from "react-router-dom";
import table from "../ui/Table.module.css";
import styles from "./MealsTable.module.css";
import type { Meal } from "../../types/Meal";
import { itemCountLabel, recipeCountLabel } from "../../utils/nutrition";
import { formatShortDayBR } from "../../utils/date";
import { EditIcon, TrashIcon } from "../ui/icons";
import { FiberCell, FiberHeader } from "../ui/FiberCell";
import { MacroCells, MacroHeaders } from "../ui/MacroCells";

type MealsTableProps = {
  meals: Meal[];
  onDelete: (meal: Meal) => void;
};

export default function MealsTable({ meals, onDelete }: MealsTableProps) {
  return (
    <div className={table.wrap}>
      <table className={[table.table, table.list, table.cards].join(" ")}>
        <thead>
          <tr>
            <th scope="col">Refeição</th>
            <th scope="col">Data</th>
            <th scope="col" className={table.numeric}>
              Kcal
            </th>
            <MacroHeaders />
            <FiberHeader />
            <th scope="col" />
          </tr>
        </thead>
        <tbody>
          {meals.map((meal) => (
            <tr key={meal.id} className={styles.row}>
              <th scope="row" className={[table.name, table.title].join(" ")}>
                <Link to={`/meals/${meal.id}`} className={styles.rowLink}>
                  {meal.mealType.name}
                </Link>
                {meal.description && (
                  <span className={[table.subtitle, styles.description].join(" ")}>
                    {meal.description}
                  </span>
                )}
              </th>
              <td className={table.when}>{formatShortDayBR(meal.date)}</td>
              <td className={[table.numeric, table.kcal].join(" ")}>
                {Math.round(meal.calories)}
                <span className={table.cardOnly}>kcal</span>
                <span className={[table.cardOnly, table.kcalNote].join(" ")}>
                  {contentsLabel(meal)}
                </span>
              </td>
              <MacroCells macronutrients={meal.macronutrients} />
              <FiberCell fiber={meal.fiber} />
              <td className={table.actionsCell}>
                <Link
                  to={`/meals/${meal.id}/edit`}
                  className={table.actionButton}
                  aria-label={`Editar ${meal.mealType.name}`}
                  title="Editar"
                >
                  <EditIcon size={16} />
                </Link>
                <button
                  type="button"
                  className={[table.actionButton, table.deleteButton].join(" ")}
                  onClick={() => onDelete(meal)}
                  aria-label={`Excluir ${meal.mealType.name}`}
                  title="Excluir"
                >
                  <TrashIcon size={16} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function contentsLabel({ items, recipes }: Meal): string {
  const counts = [];
  if (items.length > 0) counts.push(itemCountLabel(items.length));
  if (recipes.length > 0) counts.push(recipeCountLabel(recipes.length));
  return counts.join(" e ");
}
