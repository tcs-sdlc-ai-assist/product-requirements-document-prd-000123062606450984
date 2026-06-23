import React, { useMemo } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { ChartSummary } from '../ui/ChartSummary';
import type { GenreCount } from '../../types';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface GenreDistributionChartProps {
  data: GenreCount[];
}

/* ------------------------------------------------------------------ */
/*  Palette — muted neutrals + one accent                              */
/* ------------------------------------------------------------------ */

const PALETTE = [
  'var(--color-primary-600)',
  'var(--color-neutral-400)',
  'var(--color-neutral-300)',
  'var(--color-neutral-500)',
  'var(--color-primary-300)',
  'var(--color-neutral-600)',
  'var(--color-neutral-200)',
  'var(--color-primary-400)',
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const GenreDistributionChart: React.FC<GenreDistributionChartProps> = ({
  data,
}) => {
  const summaryData = useMemo(
    () =>
      data.map((d) => ({
        label: d.genre,
        value: d.count,
      })),
    [data],
  );

  return (
    <div>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={data}
            dataKey="count"
            nameKey="genre"
            cx="50%"
            cy="50%"
            outerRadius={100}
            innerRadius={50}
            paddingAngle={2}
            strokeWidth={0}
          >
            {data.map((_entry, idx) => (
              <Cell
                key={`cell-${idx}`}
                fill={PALETTE[idx % PALETTE.length]}
              />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
              fontSize: 13,
              color: 'var(--color-foreground)',
            }}
          />
          <Legend
            verticalAlign="bottom"
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: 12, color: 'var(--color-foreground-muted)' }}
          />
        </PieChart>
      </ResponsiveContainer>

      <ChartSummary
        title="Genre distribution"
        data={summaryData}
        visuallyHidden
      />
    </div>
  );
};

GenreDistributionChart.displayName = 'GenreDistributionChart';
