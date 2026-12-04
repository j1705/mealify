import { listTags } from "../services/tagService";
import type { Tag } from "../types/Tag";
import { useAsync } from "./useAsync";

const NO_TAGS: Tag[] = [];

export function useTags() {
  const { data, error } = useAsync(listTags);
  return { tags: data ?? NO_TAGS, error };
}
