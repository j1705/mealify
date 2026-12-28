import { Link } from "react-router-dom";
import table from "../ui/Table.module.css";
import type { Item } from "../../types/Item";
import { sumFiber } from "../../utils/fiber";
import { formatNumber, nutritionBasisLabel } from "../../utils/nutrition";
import { EditIcon, TrashIcon } from "../ui/icons";
import { FiberCell, FiberHeader } from "../ui/FiberCell";
import { MacroCells, MacroHeaders } from "../ui/MacroCells";

type ItemsTableProps = {
  items: Item[];
  onDelete: (item: Item) => void;
};

export default function ItemsTable({ items, onDelete }: ItemsTableProps) {
  return (
    <div className={table.wrap}>
      <table className={[table.table, table.list, table.cards].join(" ")}>
        <thead>
          <tr>
            <th scope="col">Nome</th>
            <th scope="col" className={table.numeric}>
              Kcal
            </th>
            <MacroHeaders />
            <FiberHeader />
            <th scope="col" />
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <th scope="row" className={[table.name, table.title].join(" ")}>
                {item.name}
                <span className={table.subtitle}>{nutritionBasisLabel(item.unit)}</span>
              </th>
              <td
                className={[table.numeric, table.kcal].join(" ")}
                aria-label={`${formatNumber(item.calories)} kcal`}
              >
                {formatNumber(item.calories)}
                <span className={table.cardOnly} aria-hidden="true">
                  kcal
                </span>
              </td>
              <MacroCells macronutrients={item.macronutrients} />
              <FiberCell fiber={sumFiber([item.fiber])} />
              <td className={table.actionsCell}>
                <Link
                  to={`/items/${item.id}/edit`}
                  className={table.actionButton}
                  aria-label={`Editar ${item.name}`}
                  title="Editar"
                >
                  <EditIcon size={16} />
                </Link>
                <button
                  type="button"
                  className={[table.actionButton, table.deleteButton].join(" ")}
                  onClick={() => onDelete(item)}
                  aria-label={`Excluir ${item.name}`}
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
