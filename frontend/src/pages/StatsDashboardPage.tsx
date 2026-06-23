import React, { useState, useMemo } from 'react';
import { useStats } from '../hooks/useStats';
import { Card } from '../components/ui/Card';
import { Select } from '../components/ui/Select';
import { Skeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { BarChart3 } from '../components/icons';
import { BooksOverTimeChart } from '../components/stats/BooksOverTimeChart';
import { PagesOverTimeChart } from '../components/stats/PagesOverTimeChart';
import { GenreDistributionChart } from '../components/stats/GenreDistributionChart';
import { RatingsDistributionChart } from '../components/stats/RatingsDistributionChart';
import { StreakHeatmap } from '../components/stats/StreakHeatmap';

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function buildYearOptions(): { value: string; label: string }[] {
  const currentYear = new Date().getFullYear();
  const options: { value: string; label: string }[] = [];
  for (let y = currentYear; y >= currentYear - 5; y--) {
    options.push({ value: String(y), label: String(y) });
  }
  return options;
}

/* ------------------------------------------------------------------ */
/*  Skeleton grid                                                      */
/* ------------------------------------------------------------------ */

const ChartSkeleton: React.FC = () => (
  <Card>
    <Skeleton className="mb-3 h-4 w-32" />
    <Skeleton className="h-64 w-full" />
  </Card>
);

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

const StatsDashboardPage: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState<string>(
    String(currentYear),
  );
  const yearOptions = useMemo(buildYearOptions, []);

  const { data: stats, isLoading, isError } = useStats(Number(selectedYear));

  const hasData =
    stats &&
    (stats.books_read_over_time.length > 0 ||
      stats.pages_read_over_time.length > 0 ||
      stats.genre_distribution.length > 0 ||
      stats.ratings_distribution.length > 0 ||
      stats.streak_heatmap.length > 0);

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Reading Statistics
          </h1>
          <p className="mt-1 text-sm text-foreground-muted">
            Track your reading habits and progress over time.
          </p>
        </div>

        <div className="w-36">
          <Select
            options={yearOptions}
            value={selectedYear}
            onValueChange={setSelectedYear}
            placeholder="Year"
          />
        </div>
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <ChartSkeleton />
          <ChartSkeleton />
          <ChartSkeleton />
          <ChartSkeleton />
          <div className="md:col-span-2">
            <ChartSkeleton />
          </div>
        </div>
      )}

      {/* Error state */}
      {isError && !isLoading && (
        <Card>
          <EmptyState
            icon={BarChart3}
            title="Failed to load statistics"
            description="Something went wrong while fetching your reading data. Please try again."
          />
        </Card>
      )}

      {/* Empty state */}
      {!isLoading && !isError && !hasData && (
        <Card>
          <EmptyState
            icon={BarChart3}
            title="No reading data yet"
            description={`Start logging your reading sessions to see statistics for ${selectedYear}.`}
          />
        </Card>
      )}

      {/* Charts grid */}
      {!isLoading && !isError && hasData && stats && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Books over time */}
          <Card>
            <h2 className="mb-4 text-sm font-medium text-foreground">
              Books Read per Month
            </h2>
            <BooksOverTimeChart data={stats.books_read_over_time} />
          </Card>

          {/* Pages over time */}
          <Card>
            <h2 className="mb-4 text-sm font-medium text-foreground">
              Pages Read per Month
            </h2>
            <PagesOverTimeChart data={stats.pages_read_over_time} />
          </Card>

          {/* Genre distribution */}
          <Card>
            <h2 className="mb-4 text-sm font-medium text-foreground">
              Genre Distribution
            </h2>
            <GenreDistributionChart data={stats.genre_distribution} />
          </Card>

          {/* Ratings distribution */}
          <Card>
            <h2 className="mb-4 text-sm font-medium text-foreground">
              Ratings Distribution
            </h2>
            <RatingsDistributionChart data={stats.ratings_distribution} />
          </Card>

          {/* Streak heatmap — full width */}
          <Card className="md:col-span-2">
            <h2 className="mb-4 text-sm font-medium text-foreground">
              Reading Streak
            </h2>
            <StreakHeatmap data={stats.streak_heatmap} />
          </Card>
        </div>
      )}
    </div>
  );
};

export default StatsDashboardPage;
