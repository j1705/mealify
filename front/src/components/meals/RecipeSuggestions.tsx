import styles from "../items/ItemQuantitiesEditor.module.css";
import type { Recipe } from "../../types/Recipe";
import { RecipesIcon } from "../ui/icons";
import { formatKcal } from "../../utils/nutrition";

type RecipeSuggestionsProps = {
  recipes: Recipe[];
  total: number;
  onPick: (recipe: Recipe) => void;
};

export default function RecipeSuggestions({ recipes, total, onPick }: RecipeSuggestionsProps) {
  if (recipes.length === 0) return null;
  return (
    <>
      <div className={styles.groupLabel}>Receitas</div>
      {recipes.map((recipe) => (
        <button
          type="button"
          key={recipe.id}
          className={styles.dropdownItem}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onPick(recipe)}
        >
          <span className={styles.recipeName}>
            <RecipesIcon size={16} />
            {recipe.name}
          </span>
          <span className={styles.dropdownItemMeta}>
            {`${formatKcal(recipe.perServing.calories)} / porção`}
          </span>
        </button>
      ))}
      {total > recipes.length && (
        <p role="status" className={styles.moreResults}>
          {`Mostrando ${recipes.length} de ${total} receitas. Digite mais para refinar a busca.`}
        </p>
      )}
      <div className={styles.groupLabel}>Itens</div>
    </>
  );
}
