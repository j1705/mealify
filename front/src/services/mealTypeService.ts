import type { MealType } from "../types/MealType";
import { request } from "./http";

export async function listMealTypes(signal?: AbortSignal): Promise<MealType[]> {
  return request<MealType[]>("/meal-types", "Não foi possível carregar os tipos de refeição", {
    signal,
  });
}

export async function createMealType(name: string): Promise<MealType> {
  return request<MealType>("/meal-types", "Não foi possível criar o tipo", {
    method: "POST",
    body: { name: name.trim() },
  });
}

export async function updateMealType(mealTypeId: number, name: string): Promise<MealType> {
  return request<MealType>(`/meal-types/${mealTypeId}`, "Não foi possível renomear o tipo", {
    method: "PUT",
    body: { name: name.trim() },
  });
}

export async function deleteMealType(mealTypeId: number): Promise<void> {
  await request(`/meal-types/${mealTypeId}`, "Não foi possível excluir o tipo", {
    method: "DELETE",
  });
}
