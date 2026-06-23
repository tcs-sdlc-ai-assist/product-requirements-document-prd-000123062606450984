import React from 'react';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import type { Book } from '../../types';
import { Card } from '../ui/Card';
import { StatusBadge } from '../ui/StatusBadge';
import { BookOpen, Star } from '../icons';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface BookCardProps {
  book: Book;
  onClick?: () => void;
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

/** Render filled stars for the rating (1-5). */
const StarRating: React.FC<{ rating: number }> = ({ rating }) => (
  <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
    {Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={clsx(
          'h-3.5 w-3.5',
          i < rating
            ? 'fill-primary-500 text-primary-500'
            : 'text-border fill-none',
        )}
        aria-hidden="true"
      />
    ))}
  </div>
);

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const BookCard: React.FC<BookCardProps> = ({ book, onClick }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      navigate(`/books/${book.id}`);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  };

  return (
    <Card
      padding="sm"
      className={clsx(
        'cursor-pointer',
        'flex flex-row gap-4 sm:flex-col sm:gap-0',
        'transition-colors duration-fast',
        'hover:border-foreground-muted/40',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
      )}
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      aria-label={`${book.title} by ${book.author}`}
    >
      {/* Cover */}
      <div
        className={clsx(
          'flex shrink-0 items-center justify-center overflow-hidden rounded-sm bg-surface-raised',
          'h-24 w-16 sm:h-48 sm:w-full',
        )}
      >
        {book.cover_url ? (
          <img
            src={book.cover_url}
            alt={`Cover of ${book.title}`}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <BookOpen
            className="h-8 w-8 text-foreground-muted/40 stroke-[1.5]"
            aria-hidden="true"
          />
        )}
      </div>

      {/* Info */}
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:mt-3">
        <h3 className="truncate text-sm font-semibold text-foreground">
          {book.title}
        </h3>
        <p className="truncate text-xs text-foreground-muted">{book.author}</p>

        {/* Shelves */}
        {book.shelves.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {book.shelves.map((shelf) => (
              <StatusBadge key={shelf.id} variant="default">
                {shelf.name}
              </StatusBadge>
            ))}
          </div>
        )}

        {/* Rating */}
        {book.rating !== null && book.rating > 0 && (
          <StarRating rating={book.rating} />
        )}
      </div>
    </Card>
  );
};

BookCard.displayName = 'BookCard';
