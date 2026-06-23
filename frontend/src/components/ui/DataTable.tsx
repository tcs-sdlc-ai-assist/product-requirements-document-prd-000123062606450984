import React, { useMemo, useState } from 'react';
import clsx from 'clsx';
import { ArrowUpDown, ChevronUp, ChevronDown } from '../icons';
import { Skeleton } from './Skeleton';
import { Pagination } from './Pagination';
import { SearchBar } from './SearchBar';
import { EmptyState } from './EmptyState';
import { FileText } from '../icons';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export type SortDirection = 'asc' | 'desc';

export interface DataTableColumn<T> {
  accessor: keyof T & string;
  header: string;
  sortable?: boolean;
  render?: (value: T[keyof T], row: T) => React.ReactNode;
}

export interface DataTablePagination {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  loading?: boolean;
  emptyMessage?: string;
  searchable?: boolean;
  pagination?: DataTablePagination;
  className?: string;
  /** Number of skeleton rows to show while loading. Default 5. */
  skeletonRows?: number;
}

/* ------------------------------------------------------------------ */
/*  Sort icon helper                                                   */
/* ------------------------------------------------------------------ */

const SortIcon: React.FC<{ direction: SortDirection | null }> = ({
  direction,
}) => {
  if (direction === 'asc') {
    return <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />;
  }
  if (direction === 'desc') {
    return <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />;
  }
  return (
    <ArrowUpDown
      className="h-3.5 w-3.5 opacity-0 group-hover:opacity-50"
      aria-hidden="true"
    />
  );
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export function DataTable<T extends Record<string, unknown>>({
  columns,
  data,
  loading = false,
  emptyMessage = 'No data found.',
  searchable = false,
  pagination,
  className,
  skeletonRows = 5,
}: DataTableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<SortDirection>('asc');
  const [search, setSearch] = useState('');

  /* ---- Filtering ---- */
  const filtered = useMemo(() => {
    if (!search.trim()) return data;
    const q = search.toLowerCase();
    return data.filter((row) =>
      columns.some((col) => {
        const val = row[col.accessor];
        return val != null && String(val).toLowerCase().includes(q);
      }),
    );
  }, [data, search, columns]);

  /* ---- Sorting ---- */
  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    return [...filtered].sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (aVal == null && bVal == null) return 0;
      if (aVal == null) return 1;
      if (bVal == null) return -1;
      const cmp = String(aVal).localeCompare(String(bVal), undefined, {
        numeric: true,
      });
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [filtered, sortKey, sortDir]);

  const handleSort = (accessor: string) => {
    if (sortKey === accessor) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(accessor);
      setSortDir('asc');
    }
  };

  /* ---- Aria sort value ---- */
  const ariaSortValue = (
    accessor: string,
  ): 'ascending' | 'descending' | 'none' => {
    if (sortKey !== accessor) return 'none';
    return sortDir === 'asc' ? 'ascending' : 'descending';
  };

  /* ---- Render ---- */
  return (
    <div className={clsx('flex flex-col gap-4', className)}>
      {searchable && (
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search table…"
          className="max-w-xs"
        />
      )}

      <div className="overflow-x-auto rounded-md border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-surface">
              {columns.map((col) => (
                <th
                  key={col.accessor}
                  scope="col"
                  aria-sort={col.sortable ? ariaSortValue(col.accessor) : undefined}
                  className={clsx(
                    'px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-foreground-muted',
                    col.sortable && 'cursor-pointer select-none group',
                  )}
                  onClick={col.sortable ? () => handleSort(col.accessor) : undefined}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.header}
                    {col.sortable && (
                      <SortIcon
                        direction={
                          sortKey === col.accessor ? sortDir : null
                        }
                      />
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {/* Loading skeleton */}
            {loading &&
              Array.from({ length: skeletonRows }).map((_, rowIdx) => (
                <tr
                  key={`skeleton-${rowIdx}`}
                  className="border-b border-border last:border-0"
                >
                  {columns.map((col) => (
                    <td key={col.accessor} className="px-4 py-3">
                      <Skeleton className="h-4 w-3/4" />
                    </td>
                  ))}
                </tr>
              ))}

            {/* Empty state */}
            {!loading && sorted.length === 0 && (
              <tr>
                <td colSpan={columns.length}>
                  <EmptyState
                    icon={FileText}
                    title={
                      search.trim()
                        ? 'No matching results'
                        : emptyMessage
                    }
                    description={
                      search.trim()
                        ? 'Try adjusting your search terms.'
                        : undefined
                    }
                  />
                </td>
              </tr>
            )}

            {/* Data rows */}
            {!loading &&
              sorted.map((row, rowIdx) => (
                <tr
                  key={rowIdx}
                  className="border-b border-border last:border-0 hover:bg-surface-raised transition-colors duration-fast"
                >
                  {columns.map((col) => (
                    <td
                      key={col.accessor}
                      className="px-4 py-3 text-foreground"
                    >
                      {col.render
                        ? col.render(row[col.accessor], row)
                        : (row[col.accessor] as React.ReactNode) ?? '—'}
                    </td>
                  ))}
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination && !loading && (
        <Pagination
          page={pagination.page}
          pageSize={pagination.pageSize}
          total={pagination.total}
          onPageChange={pagination.onPageChange}
        />
      )}
    </div>
  );
}

DataTable.displayName = 'DataTable';
