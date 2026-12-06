import type { Tag } from "../types/Tag";
import { request } from "./http";

export async function listTags(signal?: AbortSignal): Promise<Tag[]> {
  return request<Tag[]>("/tags", "Não foi possível carregar os tipos de refeição", { signal });
}

export async function createTag(name: string): Promise<Tag> {
  return request<Tag>("/tags", "Não foi possível criar o tipo", {
    method: "POST",
    body: { name: name.trim() },
  });
}

export async function updateTag(tagId: number, name: string): Promise<Tag> {
  return request<Tag>(`/tags/${tagId}`, "Não foi possível renomear o tipo", {
    method: "PUT",
    body: { name: name.trim() },
  });
}

export async function deleteTag(tagId: number): Promise<void> {
  await request(`/tags/${tagId}`, "Não foi possível excluir o tipo", { method: "DELETE" });
}
