import { useState } from "react";
import table from "../ui/Table.module.css";
import TagNameField from "./TagNameField";
import { EditIcon, TrashIcon } from "../ui/icons";
import type { Tag } from "../../types/Tag";

type CustomTagsTableProps = {
  tags: Tag[];
  onRename: (tag: Tag, name: string) => Promise<void>;
  onDelete: (tag: Tag) => void;
};

export default function CustomTagsTable({ tags, onRename, onDelete }: CustomTagsTableProps) {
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
          {tags.map((tag) =>
            tag.id === renamingId ? (
              <tr key={tag.id}>
                <td colSpan={2}>
                  <TagNameField
                    label={`Novo nome de ${tag.name}`}
                    initialName={tag.name}
                    submitLabel="Salvar"
                    fallbackErrorMessage="Não foi possível renomear o tipo"
                    onSubmit={(name) => onRename(tag, name)}
                    onClose={() => setRenamingId(null)}
                  />
                </td>
              </tr>
            ) : (
              <tr key={tag.id}>
                <td className={table.name}>{tag.name}</td>
                <td className={table.actionsCell}>
                  <button
                    type="button"
                    className={table.actionButton}
                    onClick={() => setRenamingId(tag.id)}
                    aria-label={`Renomear ${tag.name}`}
                    title="Renomear"
                  >
                    <EditIcon size={16} />
                  </button>
                  <button
                    type="button"
                    className={[table.actionButton, table.deleteButton].join(" ")}
                    onClick={() => onDelete(tag)}
                    aria-label={`Excluir ${tag.name}`}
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
