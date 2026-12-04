import styles from "./TagPicker.module.css";
import type { Tag } from "../../types/Tag";

type TagPickerProps = {
  id: string;
  label: string;
  tags: Tag[];
  value: number | null;
  onChange: (tagId: number) => void;
  invalid?: boolean;
};

export default function TagPicker({ id, label, tags, value, onChange, invalid }: TagPickerProps) {
  return (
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
    </div>
  );
}
