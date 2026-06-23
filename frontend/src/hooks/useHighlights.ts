// ---------------------------------------------------------------------------
// Margin Reading Tracker — Highlight hooks (TanStack Query)
// ---------------------------------------------------------------------------

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPost } from "../lib/api-client";
import type {
  Highlight,
  HighlightCreate,
  PaginatedResponse,
} from "../types";

// ---- Hooks ----

/** Fetch highlights for a book (paginated). */
export function useHighlights(bookId: number) {
  return useQuery<PaginatedResponse<Highlight>>({
    queryKey: ["highlights", bookId],
    queryFn: () =>
      apiGet<PaginatedResponse<Highlight>>(`/books/${bookId}/highlights`),
    enabled: !!bookId,
  });
}

/** Create a highlight for a book. Invalidates highlights cache. */
export function useCreateHighlight() {
  const qc = useQueryClient();
  return useMutation<
    Highlight,
    Error,
    { bookId: number; data: HighlightCreate }
  >({
    mutationFn: ({ bookId, data }) =>
      apiPost<Highlight>(`/books/${bookId}/highlights`, data),
    onSuccess: (_result, { bookId }) => {
      qc.invalidateQueries({ queryKey: ["highlights", bookId] });
    },
  });
}
