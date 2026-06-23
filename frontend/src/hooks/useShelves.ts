// ---------------------------------------------------------------------------
// Margin Reading Tracker — Shelf hooks (TanStack Query)
// ---------------------------------------------------------------------------

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPost, apiPut, apiDelete } from "../lib/api-client";
import type {
  Shelf,
  ShelfCreate,
  ShelfUpdate,
  BookShelvesAssignment,
} from "../types";

// ---- Hooks ----

/** Fetch all shelves (not paginated). */
export function useShelves() {
  return useQuery<Shelf[]>({
    queryKey: ["shelves"],
    queryFn: () => apiGet<Shelf[]>("/shelves"),
  });
}

/** Create a custom shelf. Invalidates shelves list. */
export function useCreateShelf() {
  const qc = useQueryClient();
  return useMutation<Shelf, Error, ShelfCreate>({
    mutationFn: (data) => apiPost<Shelf>("/shelves", data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["shelves"] });
    },
  });
}

/** Rename a shelf. Invalidates shelves list. */
export function useUpdateShelf() {
  const qc = useQueryClient();
  return useMutation<Shelf, Error, { shelfId: number; data: ShelfUpdate }>({
    mutationFn: ({ shelfId, data }) => apiPut<Shelf>(`/shelves/${shelfId}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["shelves"] });
    },
  });
}

/** Delete a custom shelf. Invalidates shelves list. */
export function useDeleteShelf() {
  const qc = useQueryClient();
  return useMutation<void, Error, number>({
    mutationFn: (shelfId) => apiDelete(`/shelves/${shelfId}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["shelves"] });
    },
  });
}

/** Assign a book to one or more shelves (replaces current assignments). */
export function useAssignBookToShelf() {
  const qc = useQueryClient();
  return useMutation<
    BookShelvesAssignment,
    Error,
    { bookId: number; shelfIds: number[] }
  >({
    mutationFn: ({ bookId, shelfIds }) =>
      apiPost<BookShelvesAssignment>(`/books/${bookId}/shelves`, {
        shelf_ids: shelfIds,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["books"] });
      qc.invalidateQueries({ queryKey: ["book"] });
    },
  });
}
