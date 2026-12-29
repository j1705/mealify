import { Link } from "react-router-dom";
import table from "../ui/Table.module.css";
import type { Recipe } from "../../types/Recipe";
import { servingsLabel } from "../../utils/nutrition";
import { EditIcon, TrashIcon } from "../ui/icons";
import { FiberCell, FiberHeader } from "../ui/FiberCell";
import { MacroCells, MacroHeaders } from "../ui/MacroCells";

type RecipesTableProps = {
  recipes: Recipe[];
  onDelete: (recipe: Recipe) => void;
};

export default function RecipesTable({ recipes, onDelete }: RecipesTableProps) {
  return (
    <div className={table.wrap}>
      <table className={[table.table, table.list, table.cards].join(" ")}>
        <thead>
          <tr>
            <th scope="col">Receita</th>
            <th scope="col" className={table.numeric}>
              Kcal / porção
            </th>
            <MacroHeaders />
            <FiberHeader />
            <th scope="col" />
          </tr>
        </thead>
        <tbody>
          {recipes.map((recipe) => {
            const calories = String(Math.round(recipe.perServing.calories));
            return (
              <tr key={recipe.id}>
                <th scope="row" className={[table.name, table.title].join(" ")}>
                  {recipe.name}
                  <span className={table.subtitle}>
                    {`Rende ${servingsLabel(recipe.servings)}`}
                  </span>
                  <span className={table.subtitle}>
                    {recipe.items.map((item) => item.name).join(" · ")}
                  </span>
                </th>
                <td
                  className={[table.numeric, table.kcal].join(" ")}
                  aria-label={`${calories} kcal por porção`}
                >
                  {calories}
                  <span className={table.cardOnly} aria-hidden="true">
                    kcal / porção
                  </span>
                </td>
                <MacroCells macronutrients={recipe.perServing.macronutrients} />
                <FiberCell fiber={recipe.perServing.fiber} />
                <td className={table.actionsCell}>
                  <Link
                    to={`/recipes/${recipe.id}/edit`}
                    className={table.actionButton}
                    aria-label={`Editar ${recipe.name}`}
                    title="Editar"
                  >
                    <EditIcon size={16} />
                  </Link>
                  <button
                    type="button"
                    className={[table.actionButton, table.deleteButton].join(" ")}
                    onClick={() => onDelete(recipe)}
                    aria-label={`Excluir ${recipe.name}`}
                    title="Excluir"
                  >
                    <TrashIcon size={16} />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
