import styles from "./RecipeToggle.module.css";
import { itemCountLabel } from "../../utils/nutrition";
import { ChevronRightIcon, RecipesIcon } from "../ui/icons";

type RecipeToggleProps = {
  name: string;
  itemCount: number;
  customized: boolean;
  open: boolean;
  onToggle: () => void;
};

export default function RecipeToggle({
  name,
  itemCount,
  customized,
  open,
  onToggle,
}: RecipeToggleProps) {
  return (
    <button type="button" className={styles.toggle} aria-expanded={open} onClick={onToggle}>
      <ChevronRightIcon
        size={14}
        className={[styles.chevron, open ? styles.chevronOpen : ""].join(" ")}
      />
      <RecipesIcon size={16} className={styles.icon} />
      <span>
        {name} {customized && <span className={styles.badge}>ajustada</span>}
        <span className={styles.count}>{itemCountLabel(itemCount)}</span>
      </span>
    </button>
  );
}
