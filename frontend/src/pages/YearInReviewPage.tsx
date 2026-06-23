import React, { useState, useMemo } from 'react';
import { useYearInReview } from '../hooks/useYearInReview';
import { Card } from '../components/ui/Card';
import { Select } from '../components/ui/Select';
import { Skeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import {
  BookOpen,
  Star,
  Flame,
  TrendingUp,
  BarChart3,
  Calendar,
} from '../components/icons';
import type { LucideIcon } from '../components/icons';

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
/*  KPI Card                                                           */
/* ------------------------------------------------------------------ */

interface KpiCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  sub?: string;
}

const KpiCard: React.FC<KpiCardProps> = ({ icon: Icon, label, value, sub }) => (
  <Card className="flex flex-col items-start gap-2">
    <div className="flex items-center gap-2 text-foreground-muted">
      <Icon className="h-4 w-4 stroke-[1.5]" aria-hidden="true" />
      <span className="text-xs font-medium uppercase tracking-wide">
        {label}
      </span>
    </div>
    <p className="font-mono text-3xl font-semibold tracking-tight text-foreground">
      {value}
    </p>
    {sub && (
      <p className="text-xs text-foreground-muted">{sub}</p>
    )}
  </Card>
);

/* ------------------------------------------------------------------ */
/*  Skeleton grid                                                      */
/* ------------------------------------------------------------------ */

const KpiSkeleton: React.FC = () => (
  <Card className="flex flex-col gap-2">
    <Skeleton className="h-3 w-20" />
    <Skeleton className="h-8 w-24" />
    <Skeleton className="h-3 w-28" />
  </Card>
);

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

const YearInReviewPage: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState<string>(
    String(currentYear),
  );
  const yearOptions = useMemo(buildYearOptions, []);

  const {
    data: review,
    isLoading,
    isError,
  } = useYearInReview(Number(selectedYear));

  const hasData = review && review.total_books_read > 0;

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Year in Review
          </h1>
          <p className="mt-1 text-sm text-foreground-muted">
            A summary of your reading journey in {selectedYear}.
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
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <KpiSkeleton />
          <KpiSkeleton />
          <KpiSkeleton />
          <KpiSkeleton />
          <KpiSkeleton />
          <KpiSkeleton />
        </div>
      )}

      {/* Error state */}
      {isError && !isLoading && (
        <Card>
          <EmptyState
            icon={BarChart3}
            title="Failed to load year in review"
            description="Something went wrong while fetching your summary. Please try again."
          />
        </Card>
      )}

      {/* Empty state */}
      {!isLoading && !isError && !hasData && (
        <Card>
          <EmptyState
            icon={BookOpen}
            title="No reading data for this year"
            description={`Start reading and logging books to see your ${selectedYear} summary.`}
          />
        </Card>
      )}

      {/* KPI cards */}
      {!isLoading && !isError && hasData && review && (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <KpiCard
              icon={BookOpen}
              label="Books Read"
              value={review.total_books_read}
              sub={`${review.total_pages_read.toLocaleString()} pages total`}
            />
            <KpiCard
              icon={Calendar}
              label="Total Pages"
              value={review.total_pages_read.toLocaleString()}
              sub={`${Math.round(review.total_reading_minutes / 60).toLocaleString()} hours of reading`}
            />
            <KpiCard
              icon={Star}
              label="Average Rating"
              value={review.average_rating.toFixed(1)}
              sub="across all books"
            />
            <KpiCard
              icon={Flame}
              label="Longest Streak"
              value={`${review.longest_streak} days`}
              sub="consecutive reading days"
            />
            <KpiCard
              icon={TrendingUp}
              label="Top Genres"
              value={
                review.top_genres.length > 0
                  ? review.top_genres.slice(0, 3).join(', ')
                  : '—'
              }
              sub="most read genres"
            />
            <KpiCard
              icon={BarChart3}
              label="Highlights"
              value={review.total_highlights}
              sub="passages saved"
            />
          </div>

          {/* Favorite book */}
          {review.favorite_book && (
            <Card>
              <h2 className="mb-3 text-sm font-medium text-foreground">
                Favorite Book
              </h2>
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-10 shrink-0 items-center justify-center rounded-sm bg-primary-50 text-primary-600">
                  <BookOpen className="h-5 w-5 stroke-[1.5]" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-base font-medium text-foreground">
                    {review.favorite_book.title}
                  </p>
                  <p className="text-sm text-foreground-muted">
                    {review.favorite_book.author}
                  </p>
                  <p className="mt-1 text-xs text-foreground-muted">
                    Rated {review.favorite_book.rating} ★
                  </p>
                </div>
              </div>
            </Card>
          )}

          {/* Monthly breakdown */}
          {review.monthly_breakdown.length > 0 && (
            <Card>
              <h2 className="mb-4 text-sm font-medium text-foreground">
                Monthly Breakdown
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th
                        scope="col"
                        className="py-2 pr-4 text-left text-xs font-medium uppercase tracking-wide text-foreground-muted"
                      >
                        Month
                      </th>
                      <th
                        scope="col"
                        className="py-2 pr-4 text-right text-xs font-medium uppercase tracking-wide text-foreground-muted"
                      >
                        Books
                      </th>
                      <th
                        scope="col"
                        className="py-2 text-right text-xs font-medium uppercase tracking-wide text-foreground-muted"
                      >
                        Pages
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {review.monthly_breakdown.map((mb) => (
                      <tr
                        key={mb.month}
                        className="border-b border-border last:border-0"
                      >
                        <td className="py-2 pr-4 text-foreground">
                          {mb.month}
                        </td>
                        <td className="py-2 pr-4 text-right font-mono text-foreground">
                          {mb.books}
                        </td>
                        <td className="py-2 text-right font-mono text-foreground">
                          {mb.pages.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
};

export default YearInReviewPage;
