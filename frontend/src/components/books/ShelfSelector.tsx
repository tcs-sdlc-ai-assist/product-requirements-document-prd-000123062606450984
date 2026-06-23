import React, { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { Bookmark, ChevronDown } from '../icons';
import { Checkbox } from '../ui/Checkbox';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { useShelves, useAssignBookToShelf } from '../../hooks/useShelves';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface ShelfSelectorProps {
  bookId: number;
  currentShelfIds: number[];
  className?: string;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const ShelfSelector: React.FC<ShelfSelectorProps> = ({
  bookId,
  currentShelfIds,
  className,
}) => {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<number[]>(currentShelfIds);
  const containerRef = useRef<HTMLDivElement>(null);

  const { data: shelves, isLoading } = useShelves();
  const assignMutation = useAssignBookToShelf();

  /* Sync parent prop when it changes */
  useEffect(() => {
    setSelected(currentShelfIds);
  }, [currentShelfIds]);

  /* Close on outside click */
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const handleToggle = (shelfId: number, checked: boolean) => {
    const next = checked
      ? [...selected, shelfId]
      : selected.filter((id) => id !== shelfId);
    setSelected(next);
    assignMutation.mutate({ bookId, shelfIds: next });
  };

  const selectedCount = selected.length;

  return (
    <div ref={containerRef} className={clsx('relative', className)}>
      {/* Trigger */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={clsx(
          'inline-flex items-center gap-1.5 rounded-sm border border-border bg-surface px-3 py-1.5',
          'text-sm text-foreground hover:bg-surface-raised',
          'transition-colors duration-fast',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        )}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <Bookmark className="h-4 w-4 text-foreground-muted" aria-hidden="true" />
        <span>
          {selectedCount === 0
            ? 'Add to shelf'
            : `${selectedCount} ${selectedCount === 1 ? 'shelf' : 'shelves'}`}
        </span>
        <ChevronDown
          className={clsx(
            'h-3.5 w-3.5 text-foreground-muted transition-transform duration-fast',
            open && 'rotate-180',
          )}
          aria-hidden="true"
        />
      </button>

      {/* Dropdown */}
      {open && (
        <div
          role="listbox"
          aria-label="Select shelves"
          className={clsx(
            'absolute left-0 top-full z-30 mt-1 w-56',
            'rounded-md border border-border bg-surface py-1',
            'shadow-[var(--shadow-overlay)]',
          )}
        >
          {isLoading ? (
            <div className="flex items-center justify-center py-4">
              <LoadingSpinner size="sm" />
            </div>
          ) : shelves && shelves.length > 0 ? (
            <ul className="max-h-56 overflow-y-auto">
              {shelves.map((shelf) => (
                <li
                  key={shelf.id}
                  role="option"
                  aria-selected={selected.includes(shelf.id)}
                  className="px-3 py-1.5"
                >
                  <Checkbox
                    checked={selected.includes(shelf.id)}
                    onCheckedChange={(checked) =>
                      handleToggle(shelf.id, checked)
                    }
                    label={shelf.name}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-3 py-3 text-sm text-foreground-muted">
              No shelves available
            </p>
          )}
        </div>
      )}
    </div>
  );
};

ShelfSelector.displayName = 'ShelfSelector';
