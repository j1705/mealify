import { useState } from "react";
import table from "../ui/Table.module.css";
import MealTypeNameField from "./MealTypeNameField";
import { EditIcon, TrashIcon } from "../ui/icons";
import type { MealType } from "../../types/MealType";

type CustomMealTypesTableProps = {
  mealTypes: MealType[];
  onRename: (mealType: MealType, name: string) => Promise<void>;
  onDelete: (mealType: MealType) => void;
};

export default function CustomMealTypesTable({
  mealTypes,
  onRename,
  onDelete,
}: CustomMealTypesTableProps) {
  const [renamingId, setRenamingId] = useState<number | null>(null);

  return (
    <div className={table.wrap}>
      <table className={[table.table, table.list].join(" ")}>
        <thead>
          <tr>
            <th>Nome</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {mealTypes.map((mealType) =>
            mealType.id === renamingId ? (
              <tr key={mealType.id}>
                <td colSpan={2}>
                  <MealTypeNameField
                    label={`Novo nome de ${mealType.name}`}
                    initialName={mealType.name}
                    submitLabel="Salvar"
                    fallbackErrorMessage="Não foi possível renomear o tipo"
                    onSubmit={(name) => onRename(mealType, name)}
                    onClose={() => setRenamingId(null)}
                  />
                </td>
              </tr>
            ) : (
              <tr key={mealType.id}>
                <td className={table.name}>{mealType.name}</td>
                <td className={table.actionsCell}>
                  <button
                    type="button"
                    className={table.actionButton}
                    onClick={() => setRenamingId(mealType.id)}
                    aria-label={`Renomear ${mealType.name}`}
                    title="Renomear"
                  >
                    <EditIcon size={16} />
                  </button>
                  <button
                    type="button"
                    className={[table.actionButton, table.deleteButton].join(" ")}
                    onClick={() => onDelete(mealType)}
                    aria-label={`Excluir ${mealType.name}`}
                    title="Excluir"
                  >
                    <TrashIcon size={16} />
                  </button>
                </td>
              </tr>
            ),
          )}
        </tbody>
      </table>
    </div>
  );
}
