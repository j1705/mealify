import { useState, type KeyboardEvent } from "react";
import styles from "./TagPicker.module.css";
import Button from "../ui/Button";
import Input from "../ui/Input";
import { PlusIcon } from "../ui/icons";
import type { Tag } from "../../types/Tag";
import { TAG_NAME_MAX_LENGTH, validateTagName } from "../../utils/validation";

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
            Nova tag
          </button>
        )}
      </div>
      {onCreate && creating && (
        <NewTagField onCreate={onCreate} onClose={() => setCreating(false)} />
      )}
    </div>
  );
}

type NewTagFieldProps = {
  onCreate: (name: string) => Promise<void>;
  onClose: () => void;
};

function NewTagField({ onCreate, onClose }: NewTagFieldProps) {
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function create() {
    const invalidName = validateTagName(name);
    if (invalidName) {
      setError(invalidName);
      return;
    }
    setSaving(true);
    try {
      await onCreate(name);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível criar a tag");
      setSaving(false);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      void create();
    } else if (event.key === "Escape") {
      event.preventDefault();
      onClose();
    }
  }

  return (
    <div className={styles.newTag}>
      <div className={styles.newTagRow}>
        <Input
          aria-label="Nome da nova tag"
          placeholder="Ex: Pré-treino"
          value={name}
          maxLength={TAG_NAME_MAX_LENGTH}
          onChange={(e) => {
            setName(e.target.value);
            setError(null);
          }}
          onKeyDown={handleKeyDown}
          invalid={!!error}
          disabled={saving}
          autoFocus
        />
        <Button type="button" size="sm" onClick={() => void create()} disabled={saving}>
          Criar
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={onClose} disabled={saving}>
          Cancelar
        </Button>
      </div>
      {error && (
        <span className={styles.error} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
