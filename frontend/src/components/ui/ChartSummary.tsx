import React from 'react';
import clsx from 'clsx';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface ChartSummaryDatum {
  label: string;
  value: string | number;
}

export interface ChartSummaryProps {
  title: string;
  data: ChartSummaryDatum[];
  /** When true the summary is visually hidden but available to screen readers. */
  visuallyHidden?: boolean;
  className?: string;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const ChartSummary: React.FC<ChartSummaryProps> = ({
  title,
  data,
  visuallyHidden = false,
  className,
}) => (
  <div
    role="region"
    aria-label={title}
    className={clsx(
      visuallyHidden && 'sr-only',
      className,
    )}
  >
    <table className="w-full text-sm">
      <caption className="mb-2 text-left font-medium text-foreground">
        {title}
      </caption>
      <thead>
        <tr className="border-b border-border">
          <th
            scope="col"
            className="py-1.5 pr-4 text-left text-xs font-medium uppercase tracking-wide text-foreground-muted"
          >
            Label
          </th>
          <th
            scope="col"
            className="py-1.5 text-right text-xs font-medium uppercase tracking-wide text-foreground-muted"
          >
            Value
          </th>
        </tr>
      </thead>
      <tbody>
        {data.map((datum, idx) => (
          <tr
            key={`${datum.label}-${idx}`}
            className="border-b border-border last:border-0"
          >
            <td className="py-1.5 pr-4 text-foreground">{datum.label}</td>
            <td className="py-1.5 text-right font-mono text-foreground">
              {datum.value}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

ChartSummary.displayName = 'ChartSummary';
