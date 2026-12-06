import { useCallback, useMemo, useState } from "react";
import { createMealType as createMealTypeInApi, listMealTypes } from "../services/mealTypeService";
import type { MealType } from "../types/MealType";
import { useAsync } from "./useAsync";

const NO_MEAL_TYPES: MealType[] = [];

export function useMealTypes() {
  const { data, error } = useAsync(listMealTypes);
  const [createdMealTypes, setCreatedMealTypes] = useState<MealType[]>(NO_MEAL_TYPES);

  const mealTypes = useMemo(() => {
    const loaded = data ?? NO_MEAL_TYPES;
    const loadedIds = new Set(loaded.map((mealType) => mealType.id));
    return [...loaded, ...createdMealTypes.filter((mealType) => !loadedIds.has(mealType.id))];
  }, [data, createdMealTypes]);

  const createMealType = useCallback(async (name: string) => {
    const mealType = await createMealTypeInApi(name);
    setCreatedMealTypes((current) => [...current, mealType]);
    return mealType;
  }, []);

  return { mealTypes, error, createMealType };
}
