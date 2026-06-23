import React, { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { ChartSummary } from '../ui/ChartSummary';
import type { MonthlyCount } from '../../types';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface PagesOverTimeChartProps {
  data: MonthlyCount[];
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const CHART_COLORS = {
  line: 'var(--color-primary-600)',
  fill: 'var(--color-primary-100)',
  grid: 'var(--color-border)',
  text: 'var(--color-foreground-muted)',
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const PagesOverTimeChart: React.FC<PagesOverTimeChartProps> = ({
  data,
}) => {
  const summaryData = useMemo(
    () =>
      data.map((d) => ({
        label: d.month,
        value: d.count,
      })),
    [data],
  );

  return (
    <div>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart
          data={data}
          margin={{ top: 8, right: 8, bottom: 0, left: -12 }}
        >
          <defs>
            <linearGradient id="pagesAreaFill" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor={CHART_COLORS.fill}
                stopOpacity={0.4}
              />
              <stop
                offset="100%"
                stopColor={CHART_COLORS.fill}
                stopOpacity={0.05}
              />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke={CHART_COLORS.grid}
            vertical={false}
          />
          <XAxis
            dataKey="month"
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
          />
          <Line
            type="monotone"
            dataKey="count"
            stroke={CHART_COLORS.line}
            strokeWidth={2}
            dot={{ r: 3, fill: CHART_COLORS.line }}
            activeDot={{ r: 5, fill: CHART_COLORS.line }}
            fill="url(#pagesAreaFill)"
            name="Pages"
          />
        </LineChart>
      </ResponsiveContainer>

      <ChartSummary
        title="Pages read per month"
        data={summaryData}
        visuallyHidden
      />
    </div>
  );
};

PagesOverTimeChart.displayName = 'PagesOverTimeChart';
