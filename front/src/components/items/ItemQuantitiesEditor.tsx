import { useMemo, useRef, useState, type FocusEvent } from "react";
import styles from "./ItemQuantitiesEditor.module.css";
import table from "../ui/Table.module.css";
import type { Item } from "../../types/Item";
import {
  isValidQuantityText,
  newItemQuantityDraft,
  toItemQuantity,
  type ItemQuantityDraft,
} from "./itemQuantityDraft";
import { decimalInputProps } from "../ui/decimalInputProps";
import NewItemDialog from "./NewItemDialog";
import SearchInput from "../ui/SearchInput";
import { PlusIcon, TrashIcon } from "../ui/icons";
import EmptyState from "../ui/EmptyState";
import {
  calculateBreakdown,
  formatGrams,
  formatKcal,
  formatOptionalGrams,
  nutritionBasis,
  unitLabel,
} from "../../utils/nutrition";
import { compareByName } from "../../utils/text";
import { useItemList } from "../../hooks/useItemList";
import { MAX_SEARCH_LENGTH } from "../../utils/validation";

const SUGGESTIONS_LIMIT = 20;

const COLUMN = {
  item: "Item",
  quantity: "Quantidade",
  calories: "Kcal",
  macros: "P / C / G",
  fiber: "Fibras",
} as const;

type ItemQuantitiesEditorProps = {
  itemsById: Map<number, Item>;
  missingIds: Set<number>;
  onItemPicked: (item: Item) => void;
  value: ItemQuantityDraft[];
  onChange: (items: ItemQuantityDraft[]) => void;
  highlightInvalidQuantities?: boolean;
  emptyDescription: string;
  newItemDescription: string;
};

export default function ItemQuantitiesEditor({
  itemsById,
  missingIds,
  onItemPicked,
  value,
  onChange,
  highlightInvalidQuantities = false,
  emptyDescription,
  newItemDescription,
}: ItemQuantitiesEditorProps) {
  const [search, setSearch] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [creatingItem, setCreatingItem] = useState(false);
  const [createdItemId, setCreatedItemId] = useState<number | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const {
    items: results,
    total,
    searchedTerm,
    loading,
    error,
  } = useItemList({ search, page: 1, limit: SUGGESTIONS_LIMIT });

  const addedIds = useMemo(() => new Set(value.map((entry) => entry.itemId)), [value]);

  const suggestions = useMemo(
    () => results.filter((item) => !addedIds.has(item.id)).sort(compareByName),
    [results, addedIds],
  );

  const hasMoreResults = !error && total > results.length;

  const newItemName = search.trim();
  const canCreateItem =
    newItemName !== "" && !error && !results.some((item) => hasSameName(item, newItemName));

  const breakdown = useMemo(
    () => calculateBreakdown(value.map(toItemQuantity), itemsById),
    [value, itemsById],
  );

  function itemName(itemId: number, item: Item | undefined): string {
    if (item) return item.name;
    return missingIds.has(itemId) ? "Item removido" : "Carregando...";
  }

  function addItem(item: Item) {
    onItemPicked(item);
    onChange([...value, newItemQuantityDraft(item)]);
    setSearch("");
    setDropdownOpen(false);
  }

  function openNewItem() {
    searchRef.current?.focus();
    setDropdownOpen(false);
    setCreatingItem(true);
  }

  function addCreatedItem(item: Item) {
    addItem(item);
    setCreatedItemId(item.id);
    setCreatingItem(false);
  }

  function cancelNewItem() {
    setCreatingItem(false);
    setDropdownOpen(true);
  }

  function closeDropdownOnLeave(event: FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) setDropdownOpen(false);
  }

  function updateQuantity(itemId: number, quantity: string) {
    onChange(value.map((entry) => (entry.itemId === itemId ? { ...entry, quantity } : entry)));
  }

  function removeItem(itemId: number) {
    onChange(value.filter((entry) => entry.itemId !== itemId));
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.searchWrap} onBlur={closeDropdownOnLeave}>
        <SearchInput
          ref={searchRef}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setDropdownOpen(true);
          }}
          onFocus={() => setDropdownOpen(true)}
          placeholder="Buscar item..."
          maxLength={MAX_SEARCH_LENGTH}
        />
        {dropdownOpen && (
          <div className={styles.dropdown}>
            <div className={styles.results}>
              {error && <div className={styles.dropdownEmpty}>{error}</div>}
              {!error && suggestions.length === 0 && (
                <div className={styles.dropdownEmpty}>
                  {loading
                    ? "Buscando..."
                    : searchedTerm === "" && results.length === 0
                      ? "Nenhum item cadastrado ainda."
                      : "Nenhum item encontrado."}
                </div>
              )}
              {suggestions.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  className={styles.dropdownItem}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => addItem(item)}
                >
                  <span className={styles.dropdownItemName}>{item.name}</span>
                  <span className={styles.dropdownItemMeta}>
                    {item.calories} kcal / {nutritionBasis(item.unit)}
                  </span>
                </button>
              ))}
            </div>
            {hasMoreResults && (
              <p role="status" className={styles.moreResults}>
                {`Mostrando ${suggestions.length} de ${total} itens. Digite mais para refinar a busca.`}
              </p>
            )}
            {canCreateItem && (
              <button
                type="button"
                className={styles.createItem}
                onMouseDown={(e) => e.preventDefault()}
                onClick={openNewItem}
              >
                <PlusIcon size={14} />
                <span className={styles.dropdownItemName}>{`Cadastrar "${newItemName}"`}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {creatingItem && (
        <NewItemDialog
          initialName={newItemName}
          description={newItemDescription}
          onCreated={addCreatedItem}
          onCancel={cancelNewItem}
        />
      )}

      {breakdown.length === 0 ? (
        <EmptyState title="Nenhum item adicionado" description={emptyDescription} />
      ) : (
        <div className={[table.wrap, styles.tableFrame].join(" ")}>
          <table className={[table.table, table.stacked].join(" ")}>
            <thead>
              <tr>
                <th>{COLUMN.item}</th>
                <th>{COLUMN.quantity}</th>
                <th className={table.numeric}>{COLUMN.calories}</th>
                <th className={table.numeric}>{COLUMN.macros}</th>
                <th className={table.numeric}>{COLUMN.fiber}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {breakdown.map((row, index) => (
                <tr key={row.itemId}>
                  <td className={table.name} data-label={COLUMN.item}>
                    {itemName(row.itemId, row.item)}
                  </td>
                  <td data-label={COLUMN.quantity}>
                    <div className={styles.quantityCell}>
                      <QuantityInput
                        text={value[index].quantity}
                        itemName={row.item?.name ?? "item"}
                        autoFocus={row.itemId === createdItemId}
                        highlightInvalid={highlightInvalidQuantities}
                        onChange={(text) => updateQuantity(row.itemId, text)}
                      />
                      <span className={styles.unitLabel}>
                        {row.item ? unitLabel(row.item.unit) : ""}
                      </span>
                    </div>
                  </td>
                  <td className={table.numeric} data-label={COLUMN.calories}>
                    {formatKcal(row.calories)}
                  </td>
                  <td className={table.numeric} data-label={COLUMN.macros}>
                    {formatGrams(row.protein)} / {formatGrams(row.carbohydrate)} /{" "}
                    {formatGrams(row.fat)}
                  </td>
                  <td className={table.numeric} data-label={COLUMN.fiber}>
                    {formatOptionalGrams(row.fiber)}
                  </td>
                  <td className={table.actionsCell}>
                    <button
                      type="button"
                      className={[table.actionButton, table.deleteButton].join(" ")}
                      onClick={() => removeItem(row.itemId)}
                      aria-label={`Remover ${row.item?.name ?? "item"}`}
                    >
                      <TrashIcon size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function hasSameName(item: Item, name: string): boolean {
  return item.name.toLowerCase() === name.toLowerCase();
}

type QuantityInputProps = {
  text: string;
  itemName: string;
  highlightInvalid: boolean;
  autoFocus: boolean;
  onChange: (text: string) => void;
};

function QuantityInput({
  text,
  itemName,
  highlightInvalid,
  autoFocus,
  onChange,
}: QuantityInputProps) {
  const invalid = highlightInvalid && !isValidQuantityText(text);
  return (
    <input
      className={[styles.quantityInput, invalid ? styles.quantityInputInvalid : ""].join(" ")}
      aria-invalid={invalid}
      aria-label={`Quantidade de ${itemName}`}
      autoFocus={autoFocus}
      {...decimalInputProps(text, onChange)}
    />
  );
}
