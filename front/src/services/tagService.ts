import type { Tag } from "../types/Tag";
import { request } from "./http";

export async function listTags(signal?: AbortSignal): Promise<Tag[]> {
  return request<Tag[]>("/tags", "Não foi possível carregar as tags", { signal });
}

export async function createTag(name: string): Promise<Tag> {
  return request<Tag>("/tags", "Não foi possível criar a tag", {
    method: "POST",
    body: { name: name.trim() },
  });
}
