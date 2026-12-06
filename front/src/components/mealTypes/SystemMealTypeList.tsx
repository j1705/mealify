import styles from "./SystemMealTypeList.module.css";
import type { MealType } from "../../types/MealType";

type SystemMealTypeListProps = {
  mealTypes: MealType[];
};

export default function SystemMealTypeList({ mealTypes }: SystemMealTypeListProps) {
  return (
    <ul className={styles.list}>
      {mealTypes.map((mealType) => (
        <li key={mealType.id} className={styles.chip}>
          {mealType.name}
        </li>
      ))}
    </ul>
  );
}
