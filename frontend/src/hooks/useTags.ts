// ---------------------------------------------------------------------------
// Margin Reading Tracker — Tag hooks (TanStack Query)
// ---------------------------------------------------------------------------

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPost, apiDelete } from "../lib/api-client";
import type { Tag, TagCreate, BookTagsAssignment } from "../types";

// ---- Hooks ----

/** Fetch all tags (not paginated). */
export function useTags() {
  return useQuery<Tag[]>({
    queryKey: ["tags"],
    queryFn: () => apiGet<Tag[]>("/tags"),
  });
}

/** Create a new tag. Invalidates tags list. */
export function useCreateTag() {
  const qc = useQueryClient();
  return useMutation<Tag, Error, TagCreate>({
    mutationFn: (data) => apiPost<Tag>("/tags", data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tags"] });
    },
  });
}

/** Delete a tag. Invalidates tags list. */
export function useDeleteTag() {
  const qc = useQueryClient();
  return useMutation<void, Error, number>({
    mutationFn: (tagId) => apiDelete(`/tags/${tagId}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tags"] });
    },
  });
}

/** Assign tags to a book (replaces current tag assignments). */
export function useAssignBookToTag() {
  const qc = useQueryClient();
  return useMutation<
    BookTagsAssignment,
    Error,
    { bookId: number; tagIds: number[] }
  >({
    mutationFn: ({ bookId, tagIds }) =>
      apiPost<BookTagsAssignment>(`/books/${bookId}/tags`, {
        tag_ids: tagIds,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["books"] });
      qc.invalidateQueries({ queryKey: ["book"] });
    },
  });
}
