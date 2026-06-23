import React, { useState } from 'react';
import clsx from 'clsx';
import { useRating, useSetRating } from '../../hooks/useRatings';
import { useToast } from '../../contexts/ToastContext';
import { Skeleton } from '../ui/Skeleton';
import { Star } from '../icons';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface RatingInputProps {
  bookId: number;
}

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const STAR_COUNT = 5;

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const RatingInput: React.FC<RatingInputProps> = ({ bookId }) => {
  const { addToast } = useToast();
  const { data: rating, isLoading } = useRating(bookId);
  const setRating = useSetRating();

  const currentRating = rating?.rating ?? 0;
  const [hovered, setHovered] = useState<number>(0);

  const displayValue = hovered || currentRating;

  function handleClick(value: number) {
    setRating.mutate(
      { bookId, data: { rating: value } },
      {
        onSuccess: () => {
          addToast({ title: `Rated ${value} star${value !== 1 ? 's' : ''}`, variant: 'success' });
        },
        onError: () => {
          addToast({ title: 'Failed to save rating', variant: 'error' });
        },
      },
    );
  }

  function handleKeyDown(e: React.KeyboardEvent, value: number) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick(value);
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center gap-1">
        {Array.from({ length: STAR_COUNT }).map((_, i) => (
          <Skeleton key={i} className="h-6 w-6 rounded-sm" />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div
        className="flex items-center gap-0.5"
        role="radiogroup"
        aria-label="Book rating"
        onMouseLeave={() => setHovered(0)}
      >
        {Array.from({ length: STAR_COUNT }).map((_, i) => {
          const value = i + 1;
          const isFilled = value <= displayValue;
          const isSelected = value === currentRating;

          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={`${value} star${value !== 1 ? 's' : ''}`}
              tabIndex={isSelected || (currentRating === 0 && value === 1) ? 0 : -1}
              onClick={() => handleClick(value)}
              onKeyDown={(e) => handleKeyDown(e, value)}
              onMouseEnter={() => setHovered(value)}
              className={clsx(
                'inline-flex items-center justify-center rounded-sm p-0.5',
                'transition-colors duration-150 ease-out',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                'hover:scale-110',
              )}
            >
              <Star
                className={clsx(
                  'h-5 w-5 stroke-[1.5]',
                  isFilled
                    ? 'fill-primary-500 text-primary-500'
                    : 'fill-none text-foreground-muted',
                )}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>

      {currentRating > 0 && (
        <p className="text-xs text-foreground-muted">
          Your rating: {currentRating} / {STAR_COUNT}
        </p>
      )}
    </div>
  );
};

RatingInput.displayName = 'RatingInput';
