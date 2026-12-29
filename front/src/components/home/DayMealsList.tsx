import { useState } from "react";
import { Link } from "react-router-dom";
import styles from "./DayMealsList.module.css";
import Button from "../ui/Button";
import EmptyState from "../ui/EmptyState";
import { ChevronRightIcon, MealsIcon, PlusIcon } from "../ui/icons";
import type { Meal, MealItem, MealRecipe } from "../../types/Meal";
import { formatFiber } from "../../utils/fiber";
import { formatGrams, formatKcal, servingsLabel, unitLabel } from "../../utils/nutrition";

type DayMealsListProps = {
  meals: Meal[];
  date: string;
  isToday: boolean;
};

export default function DayMealsList({ meals, date, isToday }: DayMealsListProps) {
  const [openMealId, setOpenMealId] = useState<number | null>(null);

  if (meals.length === 0) {
    return (
      <EmptyState
        icon={<MealsIcon size={24} />}
        title={isToday ? "Nenhuma refeição hoje" : "Nenhuma refeição neste dia"}
        description="Esqueceu de registrar? Você pode adicionar agora."
        action={
          <Button
            to={isToday ? "/meals/new" : `/meals/new?date=${date}`}
            size="sm"
            leftIcon={<PlusIcon size={14} />}
          >
            {isToday ? "Nova refeição" : "Registrar refeição neste dia"}
          </Button>
        }
      />
    );
  }

  function toggle(mealId: number) {
    setOpenMealId((current) => (current === mealId ? null : mealId));
  }

  return (
    <ul className={styles.list}>
      {meals.map((meal) => {
        const isOpen = openMealId === meal.id;
        const detailsId = `day-meal-${meal.id}`;
        return (
          <li key={meal.id} className={styles.meal}>
            <button
              type="button"
              className={styles.row}
              aria-expanded={isOpen}
              aria-controls={detailsId}
              onClick={() => toggle(meal.id)}
            >
              <span className={styles.info}>
                <span className={styles.mealType}>{meal.mealType.name}</span>
                {meal.description && <span className={styles.description}>{meal.description}</span>}
              </span>
              <span className={styles.calories}>{formatKcal(meal.calories)}</span>
              <ChevronRightIcon
                size={14}
                className={[styles.chevron, isOpen ? styles.chevronOpen : ""].join(" ")}
              />
            </button>
            {isOpen && (
              <div id={detailsId} className={styles.details}>
                <ul className={styles.items}>
                  {meal.items.map((item) => (
                    <DayMealItem key={item.itemId} item={item} />
                  ))}
                  {meal.recipes.map((recipe, index) => (
                    <DayMealRecipe key={index} recipe={recipe} />
                  ))}
                </ul>
                <div className={styles.macros}>
                  <span>{`Proteínas ${formatGrams(meal.macronutrients.protein)}`}</span>
                  <span>{`Carboidratos ${formatGrams(meal.macronutrients.carbohydrate)}`}</span>
                  <span>{`Gorduras ${formatGrams(meal.macronutrients.fat)}`}</span>
                  <span>{`Fibras ${formatFiber(meal.fiber)}`}</span>
                </div>
                <div className={styles.links}>
                  <Link to={`/meals/${meal.id}`} className={styles.link}>
                    Ver detalhes
                  </Link>
                  <Link to={`/meals/${meal.id}/edit`} className={styles.link}>
                    Editar
                  </Link>
                </div>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function DayMealItem({ item }: { item: MealItem }) {
  return (
    <li className={styles.item}>
      <span className={styles.itemName}>{item.name}</span>
      <span>{`${item.quantity} ${unitLabel(item.unit)}`}</span>
      <span>{formatKcal(item.calories)}</span>
    </li>
  );
}

function DayMealRecipe({ recipe }: { recipe: MealRecipe }) {
  const [open, setOpen] = useState(false);
  return (
    <li>
      <button
        type="button"
        className={[styles.item, styles.recipe].join(" ")}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span className={styles.recipeName}>
          <ChevronRightIcon
            size={12}
            className={[styles.chevron, open ? styles.chevronOpen : ""].join(" ")}
          />
          {recipe.name}
        </span>
        <span>{servingsLabel(recipe.portions)}</span>
        <span>{formatKcal(recipe.calories)}</span>
      </button>
      {open && (
        <ul className={[styles.items, styles.recipeItems].join(" ")}>
          {recipe.items.map((item) => (
            <DayMealItem key={item.itemId} item={item} />
          ))}
        </ul>
      )}
    </li>
  );
}
