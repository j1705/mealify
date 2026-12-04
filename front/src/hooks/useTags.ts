import { useCallback, useMemo, useState } from "react";
import { createTag as createTagInApi, listTags } from "../services/tagService";
import type { Tag } from "../types/Tag";
import { useAsync } from "./useAsync";

const NO_TAGS: Tag[] = [];

export function useTags() {
  const { data, error } = useAsync(listTags);
  const [createdTags, setCreatedTags] = useState<Tag[]>(NO_TAGS);

  const tags = useMemo(() => {
    const loaded = data ?? NO_TAGS;
    const loadedIds = new Set(loaded.map((tag) => tag.id));
    return [...loaded, ...createdTags.filter((tag) => !loadedIds.has(tag.id))];
  }, [data, createdTags]);

  const createTag = useCallback(async (name: string) => {
    const tag = await createTagInApi(name);
    setCreatedTags((current) => [...current, tag]);
    return tag;
  }, []);

  return { tags, error, createTag };
}
