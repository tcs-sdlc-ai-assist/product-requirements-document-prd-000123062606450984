// ---------------------------------------------------------------------------
// Margin Reading Tracker — Streak hook (TanStack Query)
// ---------------------------------------------------------------------------

import { useQuery } from "@tanstack/react-query";
import { apiGet } from "../lib/api-client";
import type { Streak } from "../types";

// ---- Hooks ----

/** Fetch the current reading streak info. */
export function useStreak() {
  return useQuery<Streak>({
    queryKey: ["streak"],
    queryFn: () => apiGet<Streak>("/streak"),
  });
}
