import type { Goals } from "../types/Goals";
import { request } from "./http";

export async function getGoals(signal?: AbortSignal): Promise<Goals> {
  return request<Goals>("/goals", "Não foi possível carregar suas metas", { signal });
}

export async function updateGoals(goals: Goals): Promise<Goals> {
  return request<Goals>("/goals", "Não foi possível salvar as metas", {
    method: "PUT",
    body: goals,
  });
}
