import { useState } from "react";
import type { Item } from "../../types/Item";
import type { Recipe } from "../../types/Recipe";
import { useRecipeList } from "../../hooks/useRecipeList";
import ItemQuantitiesEditor from "../items/ItemQuantitiesEditor";
import type { ItemQuantityDraft } from "../items/itemQuantityDraft";
import MealRecipeEditorRows from "./MealRecipeEditorRows";
import { newMealRecipeDraft, type MealRecipeDraft } from "./mealRecipeDraft";
import RecipeSuggestions from "./RecipeSuggestions";

const RECIPE_SUGGESTIONS_LIMIT = 5;

type MealContentsEditorProps = {
  itemsById: Map<number, Item>;
  missingIds: Set<number>;
  onItemPicked: (item: Item) => void;
  items: ItemQuantityDraft[];
  onItemsChange: (items: ItemQuantityDraft[]) => void;
  recipes: MealRecipeDraft[];
  onRecipesChange: (recipes: MealRecipeDraft[]) => void;
  highlightInvalidQuantities: boolean;
};

export default function MealContentsEditor({
  itemsById,
  missingIds,
  onItemPicked,
  items,
  onItemsChange,
  recipes,
  onRecipesChange,
  highlightInvalidQuantities,
}: MealContentsEditorProps) {
  const [search, setSearch] = useState("");
  const suggestions = useRecipeList({ search, page: 1, limit: RECIPE_SUGGESTIONS_LIMIT });

  function addRecipe(recipe: Recipe) {
    onRecipesChange([...recipes, newMealRecipeDraft(recipe, recipes)]);
    setSearch("");
  }

  function replaceRecipe(changed: MealRecipeDraft) {
    onRecipesChange(recipes.map((recipe) => (recipe.key === changed.key ? changed : recipe)));
  }

  function removeRecipe(key: number) {
    onRecipesChange(recipes.filter((recipe) => recipe.key !== key));
  }

  return (
    <ItemQuantitiesEditor
      search={search}
      onSearchChange={setSearch}
      searchPlaceholder="Buscar item ou receita..."
      itemsById={itemsById}
      missingIds={missingIds}
      onItemPicked={onItemPicked}
      value={items}
      onChange={onItemsChange}
      highlightInvalidQuantities={highlightInvalidQuantities}
      emptyDescription="Busque acima e adicione os itens ou as receitas desta refeição."
      newItemDescription="Depois de criado, ele entra nesta refeição."
      renderSuggestionsAbove={(closeSuggestions) => (
        <RecipeSuggestions
          recipes={suggestions.error ? [] : suggestions.items}
          total={suggestions.total}
          onPick={(recipe) => {
            addRecipe(recipe);
            closeSuggestions();
          }}
        />
      )}
    >
      {recipes.length > 0 &&
        recipes.map((recipe) => (
          <MealRecipeEditorRows
            key={recipe.key}
            recipe={recipe}
            itemsById={itemsById}
            missingIds={missingIds}
            highlightInvalid={highlightInvalidQuantities}
            onChange={replaceRecipe}
            onRemove={() => removeRecipe(recipe.key)}
          />
        ))}
    </ItemQuantitiesEditor>
  );
}
