import { useCallback } from "react";
import type { Paginated } from "../types/Pagination";
import { useDebouncedValue } from "./useDebouncedValue";
import { usePagedList, type PagedQuery } from "./usePagedList";

const SEARCH_DEBOUNCE_MS = 300;

export type PageQuery = { search: string; page: number; limit: number };

export type PageFetcher<T> = (query: PageQuery, signal: AbortSignal) => Promise<Paginated<T>>;

export function usePagedSearch<T>(fetchPage: PageFetcher<T>, { search, page, limit }: PageQuery) {
  const term = search.trim();
  const debouncedTerm = useDebouncedValue(term, SEARCH_DEBOUNCE_MS);
  const fetchSearchedPage = useCallback(
    ({ filter, ...paging }: PagedQuery<string>, signal: AbortSignal) =>
      fetchPage({ search: filter, ...paging }, signal),
    [fetchPage],
  );
  const { loadedFilter, loading, ...list } = usePagedList(fetchSearchedPage, {
    filter: debouncedTerm,
    page,
    limit,
  });

  return {
    ...list,
    searchedTerm: loadedFilter,
    loading: term !== debouncedTerm || loading,
  };
}
