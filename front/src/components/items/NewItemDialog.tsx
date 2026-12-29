import { useState } from "react";
import ItemForm from "./ItemForm";
import { EMPTY_ITEM_FORM_VALUES, toItemInput, type ItemFormValues } from "./itemFormValues";
import FormDialog from "../ui/FormDialog";
import { useSaving } from "../../hooks/useSaving";
import { createItem } from "../../services/itemService";
import type { Item } from "../../types/Item";

type NewItemDialogProps = {
  initialName: string;
  description: string;
  onCreated: (item: Item) => void;
  onCancel: () => void;
};

export default function NewItemDialog({
  initialName,
  description,
  onCreated,
  onCancel,
}: NewItemDialogProps) {
  const [values, setValues] = useState<ItemFormValues>({
    ...EMPTY_ITEM_FORM_VALUES,
    name: initialName,
  });
  const { saving, error, run } = useSaving();

  return (
    <FormDialog
      title="Novo item"
      description={description}
      error={error}
      saving={saving}
      onCancel={onCancel}
    >
      <ItemForm
        values={values}
        onChange={setValues}
        onSubmit={() => run(async () => onCreated(await createItem(toItemInput(values))))}
        submitLabel={saving ? "Salvando..." : "Criar e adicionar"}
        disabled={saving}
        onCancel={onCancel}
      />
    </FormDialog>
  );
}
