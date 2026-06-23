import React, { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { ChartSummary } from '../ui/ChartSummary';
import type { RatingCount } from '../../types';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface RatingsDistributionChartProps {
  data: RatingCount[];
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const CHART_COLORS = {
  bar: 'var(--color-primary-600)',
  grid: 'var(--color-border)',
  text: 'var(--color-foreground-muted)',
};

/** Format rating number as star label. */
function formatRating(rating: number): string {
  return `${rating} ★`;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const RatingsDistributionChart: React.FC<
  RatingsDistributionChartProps
> = ({ data }) => {
  const chartData = useMemo(
    () =>
      data.map((d) => ({
        label: formatRating(d.rating),
        count: d.count,
        rating: d.rating,
      })),
    [data],
  );

  const summaryData = useMemo(
    () =>
      data.map((d) => ({
        label: formatRating(d.rating),
        value: d.count,
      })),
    [data],
  );

  return (
    <div>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart
          data={chartData}
          margin={{ top: 8, right: 8, bottom: 0, left: -12 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke={CHART_COLORS.grid}
            vertical={false}
          />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 12, fill: CHART_COLORS.text }}
            tickLine={false}
            axisLine={{ stroke: CHART_COLORS.grid }}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 12, fill: CHART_COLORS.text }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
              fontSize: 13,
              color: 'var(--color-foreground)',
            }}
            cursor={{ fill: 'var(--color-surface-raised)' }}
          />
          <Bar
            dataKey="count"
            fill={CHART_COLORS.bar}
            radius={[4, 4, 0, 0]}
            name="Books"
          />
        </BarChart>
      </ResponsiveContainer>

      <ChartSummary
        title="Ratings distribution"
        data={summaryData}
        visuallyHidden
      />
    </div>
  );
};

RatingsDistributionChart.displayName = 'RatingsDistributionChart';
