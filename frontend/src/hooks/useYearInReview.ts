// ---------------------------------------------------------------------------
// Margin Reading Tracker — Year in Review hook (TanStack Query)
// ---------------------------------------------------------------------------

import { useQuery } from "@tanstack/react-query";
import { apiGet } from "../lib/api-client";
import type { YearInReview } from "../types";

// ---- Hooks ----

/** Fetch the year-in-review summary for a given year. */
export function useYearInReview(year?: number) {
  return useQuery<YearInReview>({
    queryKey: ["year-in-review", year],
    queryFn: () =>
      apiGet<YearInReview>(
        "/year-in-review",
        year !== undefined ? { year } : undefined,
      ),
    enabled: year !== undefined,
  });
}
