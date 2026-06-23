import React, { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { Search, X } from '../icons';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  /** Debounce delay in ms. Default 300. */
  debounceMs?: number;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  placeholder = 'Search…',
  className,
  debounceMs = 300,
}) => {
  const [internal, setInternal] = useState(value);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* Sync external → internal when parent changes value */
  useEffect(() => {
    setInternal(value);
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value;
    setInternal(next);

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      onChange(next);
    }, debounceMs);
  };

  const handleClear = () => {
    setInternal('');
    onChange('');
    if (timerRef.current) clearTimeout(timerRef.current);
  };

  /* Cleanup on unmount */
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <div className={clsx('relative', className)}>
      <Search
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted"
        aria-hidden="true"
      />

      <input
        type="text"
        value={internal}
        onChange={handleChange}
        placeholder={placeholder}
        aria-label={placeholder}
        className={clsx(
          'h-9 w-full rounded-sm border border-border bg-surface pl-9 pr-8 text-sm text-foreground',
          'placeholder:text-foreground-muted',
          'transition-colors duration-fast',
          'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background',
        )}
      />

      {internal.length > 0 && (
        <button
          type="button"
          onClick={handleClear}
          className={clsx(
            'absolute right-2 top-1/2 -translate-y-1/2',
            'inline-flex h-5 w-5 items-center justify-center rounded-sm',
            'text-foreground-muted hover:text-foreground',
            'transition-colors duration-fast',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          )}
          aria-label="Clear search"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
};

SearchBar.displayName = 'SearchBar';
