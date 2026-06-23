// ---------------------------------------------------------------------------
// Margin Reading Tracker — Rating hooks (TanStack Query)
// ---------------------------------------------------------------------------

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPost } from "../lib/api-client";
import type { Rating, RatingCreate } from "../types";

// ---- Hooks ----

/** Fetch a book's rating. Returns `null` when no rating exists (200 null). */
export function useRating(bookId: number) {
  return useQuery<Rating | null>({
    queryKey: ["ratings", bookId],
    queryFn: async () => {
      try {
        const data = await apiGet<Rating | null>(`/books/${bookId}/rating`);
        return data ?? null;
      } catch (err) {
        if (err instanceof Error && err.message === "Book not found") {
          return null;
        }
        throw err;
      }
    },
    enabled: !!bookId,
  });
}

/** Set or update a book's rating (upsert). Invalidates ratings + stats. */
export function useSetRating() {
  const qc = useQueryClient();
  return useMutation<Rating, Error, { bookId: number; data: RatingCreate }>({
    mutationFn: ({ bookId, data }) =>
      apiPost<Rating>(`/books/${bookId}/rating`, data),
    onSuccess: (_result, { bookId }) => {
      qc.invalidateQueries({ queryKey: ["ratings", bookId] });
      qc.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}
