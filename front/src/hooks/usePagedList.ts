import { useCallback, useEffect, useMemo, useState } from "react";
import type { Paginated } from "../types/Pagination";

const UNEXPECTED_ERROR = "Erro inesperado";

export type PageFilter = string | number | undefined;

export type PagedQuery<F extends PageFilter> = { filter: F; page: number; limit: number };

export type PagedFetcher<F extends PageFilter, T> = (
  query: PagedQuery<F>,
  signal: AbortSignal,
) => Promise<Paginated<T>>;

type Request<F extends PageFilter, T> = {
  fetchPage: PagedFetcher<F, T>;
  query: PagedQuery<F>;
  round: number;
};

type PageState<F extends PageFilter, T> = {
  request: Request<F, T> | null;
  items: T[];
  total: number;
  totalPages: number;
  error: string | null;
};

export function usePagedList<F extends PageFilter, T>(
  fetchPage: PagedFetcher<F, T>,
  { filter, page, limit }: PagedQuery<F>,
) {
  const [round, setRound] = useState(0);
  const [state, setState] = useState<PageState<F, T>>({
    request: null,
    items: [],
    total: 0,
    totalPages: 0,
    error: null,
  });

  const request = useMemo<Request<F, T>>(
    () => ({ fetchPage, query: { filter, page, limit }, round }),
    [fetchPage, filter, page, limit, round],
  );

  useEffect(() => {
    const controller = new AbortController();
    request.fetchPage(request.query, controller.signal).then(
      ({ data, pagination }) => {
        if (controller.signal.aborted) return;
        const { total, totalPages } = pagination;
        setState({ request, items: data, total, totalPages, error: null });
      },
      (err: unknown) => {
        if (controller.signal.aborted) return;
        const error = err instanceof Error ? err.message : UNEXPECTED_ERROR;
        setState((current) => ({ ...current, request, error }));
      },
    );
    return () => controller.abort();
  }, [request]);

  const reload = useCallback(() => setRound((current) => current + 1), []);

  return {
    items: state.items,
    total: state.total,
    totalPages: state.totalPages,
    loadedFilter: state.request ? state.request.query.filter : null,
    loading: state.request !== request,
    error: state.request === request ? state.error : null,
    reload,
  };
}
