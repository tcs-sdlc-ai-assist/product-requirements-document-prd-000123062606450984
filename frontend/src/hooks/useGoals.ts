// ---------------------------------------------------------------------------
// Margin Reading Tracker — Goal hooks (TanStack Query)
// ---------------------------------------------------------------------------

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPost, apiPut } from "../lib/api-client";
import type { Goal, GoalCreate, GoalUpdate } from "../types";

// ---- Hooks ----

/** Fetch goals, optionally filtered by year. */
export function useGoal(year?: number) {
  return useQuery<Goal[]>({
    queryKey: ["goals", year ?? "all"],
    queryFn: () =>
      apiGet<Goal[]>(
        "/goals",
        year !== undefined ? { year } : undefined,
      ),
  });
}

/** Create a yearly reading goal. Invalidates goals cache. */
export function useCreateGoal() {
  const qc = useQueryClient();
  return useMutation<Goal, Error, GoalCreate>({
    mutationFn: (data) => apiPost<Goal>("/goals", data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["goals"] });
    },
  });
}

/** Update a reading goal's target. Invalidates goals cache. */
export function useUpdateGoal() {
  const qc = useQueryClient();
  return useMutation<Goal, Error, { goalId: number; data: GoalUpdate }>({
    mutationFn: ({ goalId, data }) => apiPut<Goal>(`/goals/${goalId}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["goals"] });
    },
  });
}
