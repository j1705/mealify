import { createPortal } from "react-dom";
import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type SyntheticEvent,
} from "react";
import styles from "./NewItemDialog.module.css";
import ItemForm from "./ItemForm";
import { EMPTY_ITEM_FORM_VALUES, toItemInput, type ItemFormValues } from "./itemFormValues";
import Alert from "../ui/Alert";
import { useSaving } from "../../hooks/useSaving";
import { createItem } from "../../services/itemService";
import type { Item } from "../../types/Item";

type NewItemDialogProps = {
  initialName: string;
  description: string;
  onCreated: (item: Item) => void;
  onCancel: () => void;
};

function keepFromOuterForm(event: FormEvent) {
  event.stopPropagation();
}

export default function NewItemDialog({
  initialName,
  description,
  onCreated,
  onCancel,
}: NewItemDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [values, setValues] = useState<ItemFormValues>({
    ...EMPTY_ITEM_FORM_VALUES,
    name: initialName,
  });
  const { saving, error, run } = useSaving();

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  function handleEscape(event: SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault();
    if (!saving) onCancel();
  }

  return createPortal(
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={titleId}
      onCancel={handleEscape}
      onSubmit={keepFromOuterForm}
    >
      <div className={styles.box}>
        <div>
          <h2 id={titleId} className={styles.title}>
            Novo item
          </h2>
          <p className={styles.description}>{description}</p>
        </div>

        {error && <Alert variant="error">{error}</Alert>}

        <ItemForm
          values={values}
          onChange={setValues}
          onSubmit={() => run(async () => onCreated(await createItem(toItemInput(values))))}
          submitLabel={saving ? "Salvando..." : "Criar e adicionar"}
          disabled={saving}
          onCancel={onCancel}
        />
      </div>
    </dialog>,
    document.body,
  );
}
