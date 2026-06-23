// ---------------------------------------------------------------------------
// Margin Reading Tracker — Review hooks (TanStack Query)
// ---------------------------------------------------------------------------

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPost } from "../lib/api-client";
import type { Review, ReviewCreate } from "../types";

// ---- Hooks ----

/** Fetch a book's review. Returns `null` when no review exists (200 null). */
export function useReview(bookId: number) {
  return useQuery<Review | null>({
    queryKey: ["reviews", bookId],
    queryFn: async () => {
      try {
        const data = await apiGet<Review | null>(`/books/${bookId}/review`);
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

/** Set or update a book's review (upsert). Invalidates reviews cache. */
export function useSetReview() {
  const qc = useQueryClient();
  return useMutation<Review, Error, { bookId: number; data: ReviewCreate }>({
    mutationFn: ({ bookId, data }) =>
      apiPost<Review>(`/books/${bookId}/review`, data),
    onSuccess: (_result, { bookId }) => {
      qc.invalidateQueries({ queryKey: ["reviews", bookId] });
    },
  });
}
