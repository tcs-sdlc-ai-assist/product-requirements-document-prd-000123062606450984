// ---------------------------------------------------------------------------
// Margin Reading Tracker — Reading Session hooks (TanStack Query)
// ---------------------------------------------------------------------------

import { useQuery, useMutation, useQueryClient, type QueryKey } from "@tanstack/react-query";
import { apiGet, apiPost } from "../lib/api-client";
import type {
  ReadingSession,
  ReadingSessionCreate,
  PaginatedResponse,
} from "../types";

// ---- Param types ----

export interface SessionsParams {
  page?: number;
  page_size?: number;
}

// ---- Hooks ----

/** Fetch paginated reading sessions for a book. */
export function useSessions(bookId: number, params?: SessionsParams) {
  return useQuery<PaginatedResponse<ReadingSession>>({
    queryKey: ["sessions", bookId, params ?? {}],
    queryFn: () =>
      apiGet<PaginatedResponse<ReadingSession>>(
        `/books/${bookId}/sessions`,
        params as Record<string, unknown>,
      ),
    enabled: !!bookId,
  });
}

/** Log a new reading session with optimistic cache update. */
export function useCreateSession() {
  const qc = useQueryClient();

  return useMutation<
    ReadingSession,
    Error,
    { bookId: number; data: ReadingSessionCreate },
    { previousSessions: [QueryKey, PaginatedResponse<ReadingSession> | undefined][] }
  >({
    mutationFn: ({ bookId, data }) =>
      apiPost<ReadingSession>(`/books/${bookId}/sessions`, data),

    onMutate: async ({ bookId, data }) => {
      // Cancel in-flight fetches so they don't overwrite our optimistic update
      await qc.cancelQueries({ queryKey: ["sessions", bookId] });

      // Snapshot previous sessions cache (first matching query)
      const previousSessions = qc.getQueriesData<PaginatedResponse<ReadingSession>>({
        queryKey: ["sessions", bookId],
      });

      // Build an optimistic session entry
      const optimistic: ReadingSession = {
        id: -Date.now(), // temporary negative id
        book_id: bookId,
        date: data.date,
        duration_minutes: data.duration_minutes,
        pages_read: data.pages_read,
        notes: data.notes ?? "",
        created_at: new Date().toISOString(),
      };

      // Prepend the optimistic session into every matching cached page
      qc.setQueriesData<PaginatedResponse<ReadingSession>>(
        { queryKey: ["sessions", bookId] },
        (old) => {
          if (!old) return old;
          return {
            ...old,
            items: [optimistic, ...old.items],
            total: old.total + 1,
          };
        },
      );

      return { previousSessions };
    },

    onError: (_err, { bookId }, context) => {
      // Roll back to the snapshot on failure
      if (context?.previousSessions) {
        for (const [key, data] of context.previousSessions) {
          qc.setQueryData(key, data);
        }
      }
    },

    onSettled: (_data, _err, { bookId }) => {
      qc.invalidateQueries({ queryKey: ["sessions", bookId] });
      qc.invalidateQueries({ queryKey: ["books"] });
      qc.invalidateQueries({ queryKey: ["book", bookId] });
      qc.invalidateQueries({ queryKey: ["streak"] });
      qc.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}
