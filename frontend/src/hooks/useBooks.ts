// ---------------------------------------------------------------------------
// Margin Reading Tracker — Book hooks (TanStack Query)
// ---------------------------------------------------------------------------

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPost, apiPut, apiDelete } from "../lib/api-client";
import type {
  Book,
  BookCreate,
  BookUpdate,
  BookSearchResponse,
  ImportResult,
  PaginatedResponse,
} from "../types";

// ---- Query key factories ----

const bookKeys = {
  all: ["books"] as const,
  lists: () => [...bookKeys.all, "list"] as const,
  list: (params?: BooksParams) => [...bookKeys.lists(), params ?? {}] as const,
  details: () => [...bookKeys.all, "detail"] as const,
  detail: (id: number) => [...bookKeys.details(), id] as const,
};

// ---- Param types ----

export interface BooksParams {
  search?: string;
  page?: number;
  page_size?: number;
  shelf_id?: number;
  tag_id?: number;
}

// ---- Hooks ----

/** Fetch paginated book list with optional search / filter. */
export function useBooks(params?: BooksParams) {
  return useQuery<PaginatedResponse<Book>>({
    queryKey: ["books", params ?? {}],
    queryFn: () =>
      apiGet<PaginatedResponse<Book>>("/books", params as Record<string, unknown>),
  });
}

/** Fetch a single book by ID. Returns `null` on 404. */
export function useBook(bookId: number) {
  return useQuery<Book | null>({
    queryKey: ["book", bookId],
    queryFn: async () => {
      try {
        return await apiGet<Book>(`/books/${bookId}`);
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

/** Create a new book. Invalidates the books list on success. */
export function useCreateBook() {
  const qc = useQueryClient();
  return useMutation<Book, Error, BookCreate>({
    mutationFn: (data) => apiPost<Book>("/books", data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["books"] });
    },
  });
}

/** Update an existing book. Invalidates books list + book detail. */
export function useUpdateBook() {
  const qc = useQueryClient();
  return useMutation<Book, Error, { bookId: number; data: BookUpdate }>({
    mutationFn: ({ bookId, data }) => apiPut<Book>(`/books/${bookId}`, data),
    onSuccess: (_result, { bookId }) => {
      qc.invalidateQueries({ queryKey: ["books"] });
      qc.invalidateQueries({ queryKey: ["book", bookId] });
    },
  });
}

/** Delete a book. Invalidates the books list on success. */
export function useDeleteBook() {
  const qc = useQueryClient();
  return useMutation<void, Error, number>({
    mutationFn: (bookId) => apiDelete(`/books/${bookId}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["books"] });
    },
  });
}

/** Import books from a Goodreads CSV file. Invalidates books list. */
export function useImportBooks() {
  const qc = useQueryClient();
  return useMutation<ImportResult, Error, File>({
    mutationFn: (file) => {
      const formData = new FormData();
      formData.append("file", file);
      return apiPost<ImportResult>("/books/import", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["books"] });
    },
  });
}

/** Search external book APIs (Open Library / Google Books). */
export function useSearchExternalBooks() {
  return useMutation<BookSearchResponse, Error, string>({
    mutationFn: (query) =>
      apiGet<BookSearchResponse>("/books/search", { q: query }),
  });
}
