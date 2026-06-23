// ---------------------------------------------------------------------------
// Margin Reading Tracker — Stats hook (TanStack Query)
// ---------------------------------------------------------------------------

import { useQuery } from "@tanstack/react-query";
import { apiGet } from "../lib/api-client";
import type { Stats } from "../types";

// ---- Hooks ----

/** Fetch reading statistics for a given year. */
export function useStats(year?: number) {
  return useQuery<Stats>({
    queryKey: ["stats", year],
    queryFn: () =>
      apiGet<Stats>("/stats", year !== undefined ? { year } : undefined),
    enabled: year !== undefined,
  });
}
