// ---------------------------------------------------------------------------
// Margin Reading Tracker — Reminder hooks (TanStack Query)
// ---------------------------------------------------------------------------

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPost, apiPut } from "../lib/api-client";
import type { Reminder, ReminderCreate, ReminderUpdate } from "../types";

// ---- Hooks ----

/** Fetch the current reminder. Returns `null` when none is configured. */
export function useReminder() {
  return useQuery<Reminder | null>({
    queryKey: ["reminder"],
    queryFn: async () => {
      const data = await apiGet<Reminder | null>("/reminder");
      return data ?? null;
    },
  });
}

/** Create a daily reading reminder. Invalidates reminder cache. */
export function useSetReminder() {
  const qc = useQueryClient();
  return useMutation<Reminder, Error, ReminderCreate>({
    mutationFn: (data) => apiPost<Reminder>("/reminder", data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["reminder"] });
    },
  });
}

/** Update an existing reminder. Invalidates reminder cache. */
export function useUpdateReminder() {
  const qc = useQueryClient();
  return useMutation<
    Reminder,
    Error,
    { reminderId: number; data: ReminderUpdate }
  >({
    mutationFn: ({ reminderId, data }) =>
      apiPut<Reminder>(`/reminder/${reminderId}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["reminder"] });
    },
  });
}
