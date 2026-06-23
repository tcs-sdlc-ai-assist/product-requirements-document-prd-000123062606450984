// ---------------------------------------------------------------------------
// Margin Reading Tracker — Axios-based API Client
// Base URL from VITE_API_URL env var; all resource paths prefixed with /api/v1.
// Matches the API contract: code/contract/API_CONTRACT.md
// ---------------------------------------------------------------------------

import axios from "axios";
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse } from "axios";
import type { ApiError } from "../types";

// ---------------------------------------------------------------------------
// Axios instance
// ---------------------------------------------------------------------------

const BASE_URL: string =
  import.meta.env.VITE_API_URL ?? "http://localhost:8000";

const apiInstance: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 30_000,
});

// ---------------------------------------------------------------------------
// Response interceptor — extract `detail` from error responses
// ---------------------------------------------------------------------------

apiInstance.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error) => {
    if (axios.isAxiosError(error) && error.response) {
      const data = error.response.data as ApiError | undefined;
      const message =
        data?.detail ?? error.response.statusText ?? "Unknown error";
      return Promise.reject(new Error(message));
    }
    // Network / timeout errors
    return Promise.reject(
      new Error(
        error instanceof Error ? error.message : "Network error",
      ),
    );
  },
);

// ---------------------------------------------------------------------------
// Typed helper functions — all paths are relative to /api/v1
// (pass the full path for non-versioned endpoints like /api/health)
// ---------------------------------------------------------------------------

const API_PREFIX = "/api/v1";

/**
 * Build the full URL path.
 * If `path` already starts with `/api/` it is used as-is (e.g. `/api/health`).
 * Otherwise it is prefixed with `/api/v1`.
 *
 * Paths MUST NOT end with a trailing slash (contract convention).
 */
function resolvePath(path: string): string {
  if (path.startsWith("/api/")) {
    return path;
  }
  return `${API_PREFIX}${path.startsWith("/") ? "" : "/"}${path}`;
}

/**
 * GET request.
 * @param path  Resource path, e.g. `/books` → `/api/v1/books`
 * @param params  Optional query parameters object
 */
export async function apiGet<T>(
  path: string,
  params?: Record<string, unknown>,
): Promise<T> {
  const response = await apiInstance.get<T>(resolvePath(path), { params });
  return response.data;
}

/**
 * POST request.
 * @param path  Resource path, e.g. `/books` → `/api/v1/books`
 * @param data  Optional request body
 * @param config  Optional extra Axios config (e.g. for multipart/form-data)
 */
export async function apiPost<T>(
  path: string,
  data?: unknown,
  config?: AxiosRequestConfig,
): Promise<T> {
  const response = await apiInstance.post<T>(
    resolvePath(path),
    data,
    config,
  );
  return response.data;
}

/**
 * PUT request.
 * @param path  Resource path, e.g. `/books/1` → `/api/v1/books/1`
 * @param data  Optional request body
 */
export async function apiPut<T>(
  path: string,
  data?: unknown,
): Promise<T> {
  const response = await apiInstance.put<T>(resolvePath(path), data);
  return response.data;
}

/**
 * DELETE request.
 * Returns void — the contract uses 204 No Content for deletes.
 * @param path  Resource path, e.g. `/books/1` → `/api/v1/books/1`
 */
export async function apiDelete(path: string): Promise<void> {
  await apiInstance.delete(resolvePath(path));
}

// ---------------------------------------------------------------------------
// Export the raw instance for advanced use (e.g. file uploads with custom
// Content-Type headers).
// ---------------------------------------------------------------------------

export { apiInstance };
