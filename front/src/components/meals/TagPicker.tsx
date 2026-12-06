import { useState } from "react";
import styles from "./TagPicker.module.css";
import TagNameField from "../tags/TagNameField";
import { PlusIcon } from "../ui/icons";
import type { Tag } from "../../types/Tag";

type TagPickerProps = {
  id: string;
  label: string;
  tags: Tag[];
  value: number | null;
  onChange: (tagId: number) => void;
  onCreate?: (name: string) => Promise<void>;
  invalid?: boolean;
};

export default function TagPicker({
  id,
  label,
  tags,
  value,
  onChange,
  onCreate,
  invalid,
}: TagPickerProps) {
  const [creating, setCreating] = useState(false);

  return (
    <div className={styles.picker}>
      <div
        id={id}
        role="radiogroup"
        aria-label={label}
        aria-invalid={invalid || undefined}
        className={styles.group}
      >
        {tags.map((tag) => {
          const checked = tag.id === value;
          return (
            <button
              key={tag.id}
              type="button"
              role="radio"
              aria-checked={checked}
              className={[styles.chip, checked ? styles.checked : ""].filter(Boolean).join(" ")}
              onClick={() => onChange(tag.id)}
            >
              {tag.name}
            </button>
          );
        })}
        {onCreate && !creating && (
          <button
            type="button"
            className={[styles.chip, styles.newChip].join(" ")}
            onClick={() => setCreating(true)}
          >
            <PlusIcon size={14} />
            Novo tipo
          </button>
        )}
      </div>
      {onCreate && creating && (
        <TagNameField
          label="Nome do novo tipo"
          placeholder="Ex: Pré-treino"
          submitLabel="Criar"
          fallbackErrorMessage="Não foi possível criar o tipo"
          onSubmit={onCreate}
          onClose={() => setCreating(false)}
        />
      )}
    </div>
  );
}
