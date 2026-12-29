import { useMemo, useRef, useState, type FocusEvent, type ReactNode } from "react";
import styles from "./ItemQuantitiesEditor.module.css";
import table from "../ui/Table.module.css";
import type { Item } from "../../types/Item";
import {
  itemDisplayName,
  newItemQuantityDraft,
  toItemQuantity,
  type ItemQuantityDraft,
} from "./itemQuantityDraft";
import NewItemDialog from "./NewItemDialog";
import { QuantityInput, QuantityRow, QuantityTable, RemoveButton } from "./QuantityTable";
import SearchInput from "../ui/SearchInput";
import { PlusIcon } from "../ui/icons";
import EmptyState from "../ui/EmptyState";
import {
  calculateBreakdown,
  formatOptionalGrams,
  nutritionBasis,
  unitLabel,
} from "../../utils/nutrition";
import { compareByName } from "../../utils/text";
import { useItemList } from "../../hooks/useItemList";
import { MAX_SEARCH_LENGTH } from "../../utils/validation";

const SUGGESTIONS_LIMIT = 20;

type ItemQuantitiesEditorProps = {
  search: string;
  onSearchChange: (search: string) => void;
  searchPlaceholder?: string;
  itemsById: Map<number, Item>;
  missingIds: Set<number>;
  onItemPicked: (item: Item) => void;
  value: ItemQuantityDraft[];
  onChange: (items: ItemQuantityDraft[]) => void;
  highlightInvalidQuantities?: boolean;
  emptyDescription: string;
  newItemDescription: string;
  renderSuggestionsAbove?: (closeSuggestions: () => void) => ReactNode;
  children?: ReactNode;
};

export default function ItemQuantitiesEditor({
  search,
  onSearchChange,
  searchPlaceholder = "Buscar item...",
  itemsById,
  missingIds,
  onItemPicked,
  value,
  onChange,
  highlightInvalidQuantities = false,
  emptyDescription,
  newItemDescription,
  renderSuggestionsAbove,
  children,
}: ItemQuantitiesEditorProps) {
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

  function addItem(item: Item) {
    onItemPicked(item);
    onChange([...value, newItemQuantityDraft(item)]);
    onSearchChange("");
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
            onSearchChange(e.target.value);
            setDropdownOpen(true);
          }}
          onFocus={() => setDropdownOpen(true)}
          placeholder={searchPlaceholder}
          maxLength={MAX_SEARCH_LENGTH}
        />
        {dropdownOpen && (
          <div className={styles.dropdown}>
            <div className={styles.results}>
              {renderSuggestionsAbove?.(() => setDropdownOpen(false))}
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

      {breakdown.length === 0 && !children ? (
        <EmptyState title="Nenhum item adicionado" description={emptyDescription} />
      ) : (
        <div className={[table.wrap, styles.tableFrame].join(" ")}>
          <QuantityTable removable>
            {breakdown.map((row, index) => {
              const label = row.item?.name ?? "item";
              return (
                <QuantityRow
                  key={row.itemId}
                  name={itemDisplayName(row.itemId, row.item, missingIds)}
                  quantity={
                    <QuantityInput
                      label={`Quantidade de ${label}`}
                      text={value[index].quantity}
                      unit={row.item ? unitLabel(row.item.unit) : ""}
                      autoFocus={row.itemId === createdItemId}
                      highlightInvalid={highlightInvalidQuantities}
                      onChange={(text) => updateQuantity(row.itemId, text)}
                    />
                  }
                  totals={row}
                  fiber={formatOptionalGrams(row.fiber)}
                  actions={<RemoveButton label={label} onClick={() => removeItem(row.itemId)} />}
                />
              );
            })}
            {children}
          </QuantityTable>
        </div>
      )}
    </div>
  );
}

function hasSameName(item: Item, name: string): boolean {
  return item.name.toLowerCase() === name.toLowerCase();
}
