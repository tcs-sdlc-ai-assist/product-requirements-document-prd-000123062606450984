import React, { useMemo, useState, useCallback } from 'react';
import { Group } from '@visx/group';
import { scaleLinear } from '@visx/scale';
import { ChartSummary } from '../ui/ChartSummary';
import type { HeatmapEntry } from '../../types';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface StreakHeatmapProps {
  data: HeatmapEntry[];
}

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const CELL_SIZE = 14;
const CELL_GAP = 2;
const CELL_TOTAL = CELL_SIZE + CELL_GAP;
const MARGIN = { top: 20, left: 32 };
const DAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];
const MONTH_LABELS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

interface DayCell {
  date: string;
  sessions: number;
  week: number;
  dayOfWeek: number;
}

function buildGrid(entries: HeatmapEntry[]): {
  cells: DayCell[];
  totalWeeks: number;
} {
  const lookup = new Map<string, number>();
  for (const e of entries) {
    lookup.set(e.date, e.sessions);
  }

  if (entries.length === 0) {
    return { cells: [], totalWeeks: 0 };
  }

  // Sort dates to find range
  const sortedDates = [...entries].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  );
  const startDate = new Date(sortedDates[0].date);
  const endDate = new Date(sortedDates[sortedDates.length - 1].date);

  // Align start to Sunday
  const alignedStart = new Date(startDate);
  alignedStart.setDate(alignedStart.getDate() - alignedStart.getDay());

  const cells: DayCell[] = [];
  const current = new Date(alignedStart);
  let week = 0;

  while (current <= endDate) {
    const dateStr = current.toISOString().slice(0, 10);
    const dayOfWeek = current.getDay();

    cells.push({
      date: dateStr,
      sessions: lookup.get(dateStr) ?? 0,
      week,
      dayOfWeek,
    });

    current.setDate(current.getDate() + 1);
    if (current.getDay() === 0) {
      week += 1;
    }
  }

  return { cells, totalWeeks: week + 1 };
}

function getMonthPositions(cells: DayCell[]): { label: string; week: number }[] {
  const positions: { label: string; week: number }[] = [];
  let lastMonth = -1;

  for (const cell of cells) {
    if (cell.dayOfWeek !== 0) continue;
    const month = new Date(cell.date).getMonth();
    if (month !== lastMonth) {
      positions.push({ label: MONTH_LABELS[month], week: cell.week });
      lastMonth = month;
    }
  }

  return positions;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const StreakHeatmap: React.FC<StreakHeatmapProps> = ({ data }) => {
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    date: string;
    sessions: number;
  } | null>(null);

  const { cells, totalWeeks } = useMemo(() => buildGrid(data), [data]);
  const monthPositions = useMemo(() => getMonthPositions(cells), [cells]);

  const maxSessions = useMemo(
    () => Math.max(1, ...cells.map((c) => c.sessions)),
    [cells],
  );

  const colorScale = useMemo(
    () =>
      scaleLinear<string>({
        domain: [0, maxSessions],
        range: ['var(--color-neutral-200)', 'var(--color-primary-600)'],
      }),
    [maxSessions],
  );

  const width = MARGIN.left + totalWeeks * CELL_TOTAL + 8;
  const height = MARGIN.top + 7 * CELL_TOTAL + 8;

  const handleMouseEnter = useCallback(
    (cell: DayCell, x: number, y: number) => {
      setTooltip({ x, y, date: cell.date, sessions: cell.sessions });
    },
    [],
  );

  const handleMouseLeave = useCallback(() => {
    setTooltip(null);
  }, []);

  const summaryData = useMemo(() => {
    const totalSessions = cells.reduce((sum, c) => sum + c.sessions, 0);
    const activeDays = cells.filter((c) => c.sessions > 0).length;
    return [
      { label: 'Total sessions', value: totalSessions },
      { label: 'Active days', value: activeDays },
      { label: 'Peak sessions (single day)', value: maxSessions },
    ];
  }, [cells, maxSessions]);

  if (cells.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-foreground-muted">
        No reading activity data available.
      </p>
    );
  }

  return (
    <div className="relative">
      <div className="overflow-x-auto">
        <svg
          width={width}
          height={height}
          role="img"
          aria-label="Reading streak heatmap"
        >
          <Group top={MARGIN.top} left={MARGIN.left}>
            {/* Day labels */}
            {DAY_LABELS.map((label, idx) =>
              label ? (
                <text
                  key={idx}
                  x={-8}
                  y={idx * CELL_TOTAL + CELL_SIZE / 2}
                  textAnchor="end"
                  dominantBaseline="central"
                  className="fill-foreground-muted"
                  fontSize={10}
                >
                  {label}
                </text>
              ) : null,
            )}

            {/* Month labels */}
            {monthPositions.map((mp) => (
              <text
                key={`${mp.label}-${mp.week}`}
                x={mp.week * CELL_TOTAL}
                y={-6}
                textAnchor="start"
                className="fill-foreground-muted"
                fontSize={10}
              >
                {mp.label}
              </text>
            ))}

            {/* Cells */}
            {cells.map((cell) => {
              const x = cell.week * CELL_TOTAL;
              const y = cell.dayOfWeek * CELL_TOTAL;
              return (
                <rect
                  key={cell.date}
                  x={x}
                  y={y}
                  width={CELL_SIZE}
                  height={CELL_SIZE}
                  rx={2}
                  fill={colorScale(cell.sessions)}
                  className="transition-opacity duration-fast"
                  onMouseEnter={() =>
                    handleMouseEnter(cell, x + MARGIN.left, y + MARGIN.top)
                  }
                  onMouseLeave={handleMouseLeave}
                />
              );
            })}
          </Group>
        </svg>
      </div>

      {/* Tooltip */}
      {tooltip && (
        <div
          className="pointer-events-none absolute z-10 rounded-sm border border-border bg-surface px-2.5 py-1.5 text-xs text-foreground"
          style={{
            left: tooltip.x + CELL_SIZE + 4,
            top: tooltip.y - 8,
          }}
          role="tooltip"
        >
          <span className="font-medium">{tooltip.date}</span>
          <span className="ml-2 text-foreground-muted">
            {tooltip.sessions} session{tooltip.sessions !== 1 ? 's' : ''}
          </span>
        </div>
      )}

      <ChartSummary
        title="Reading streak heatmap"
        data={summaryData}
        visuallyHidden
      />
    </div>
  );
};

StreakHeatmap.displayName = 'StreakHeatmap';
