import { useState } from "react";
import styles from "./MealTypePicker.module.css";
import MealTypeNameField from "../mealTypes/MealTypeNameField";
import { PlusIcon } from "../ui/icons";
import type { MealType } from "../../types/MealType";

type MealTypePickerProps = {
  id: string;
  label: string;
  mealTypes: MealType[];
  value: number | null;
  onChange: (mealTypeId: number) => void;
  onCreate?: (name: string) => Promise<void>;
  invalid?: boolean;
};

export default function MealTypePicker({
  id,
  label,
  mealTypes,
  value,
  onChange,
  onCreate,
  invalid,
}: MealTypePickerProps) {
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
        {mealTypes.map((mealType) => {
          const checked = mealType.id === value;
          return (
            <button
              key={mealType.id}
              type="button"
              role="radio"
              aria-checked={checked}
              className={[styles.chip, checked ? styles.checked : ""].filter(Boolean).join(" ")}
              onClick={() => onChange(mealType.id)}
            >
              {mealType.name}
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
        <MealTypeNameField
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
