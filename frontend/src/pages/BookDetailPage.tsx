import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import clsx from 'clsx';
import { useBook, useDeleteBook } from '../hooks/useBooks';
import { Container } from '../components/layout/Container';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Skeleton } from '../components/ui/Skeleton';
import { Tabs } from '../components/ui/Tabs';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Breadcrumb } from '../components/ui/Breadcrumb';
import { EmptyState } from '../components/ui/EmptyState';
import { BookOpen, Edit, Trash2, Star, ChevronLeft } from '../components/icons';
import type { TabItem } from '../components/ui/Tabs';

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const StarRating: React.FC<{ rating: number }> = ({ rating }) => (
  <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
    {Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={clsx(
          'h-4 w-4',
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
/*  Loading skeleton                                                   */
/* ------------------------------------------------------------------ */

const DetailSkeleton: React.FC = () => (
  <div className="flex flex-col gap-6 sm:flex-row sm:gap-8">
    <Skeleton className="h-64 w-44 shrink-0 rounded-md" />
    <div className="flex flex-1 flex-col gap-3">
      <Skeleton className="h-7 w-3/4" />
      <Skeleton className="h-5 w-1/2" />
      <Skeleton className="h-4 w-1/3" />
      <div className="mt-4 flex gap-2">
        <Skeleton className="h-6 w-20 rounded-full" />
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
    </div>
  </div>
);

/* ------------------------------------------------------------------ */
/*  Placeholder tab content                                            */
/* ------------------------------------------------------------------ */

const SessionsTab: React.FC = () => (
  <EmptyState
    icon={BookOpen}
    title="No reading sessions yet"
    description="Log a reading session to track your progress."
  />
);

const HighlightsTab: React.FC = () => (
  <EmptyState
    icon={BookOpen}
    title="No highlights yet"
    description="Save your favorite passages while reading."
  />
);

const RatingReviewTab: React.FC<{ rating: number | null }> = ({ rating }) => (
  <div className="flex flex-col gap-4">
    {rating !== null && rating > 0 ? (
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium text-foreground-muted">Your rating</p>
        <StarRating rating={rating} />
      </div>
    ) : (
      <EmptyState
        icon={Star}
        title="No rating yet"
        description="Rate this book when you're ready."
      />
    )}
  </div>
);

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

const BookDetailPage: React.FC = () => {
  const { bookId } = useParams<{ bookId: string }>();
  const navigate = useNavigate();
  const numericId = Number(bookId);

  const bookQuery = useBook(numericId);
  const deleteMutation = useDeleteBook();

  const [deleteOpen, setDeleteOpen] = useState(false);

  const book = bookQuery.data;
  const isLoading = bookQuery.isLoading;
  const isError = bookQuery.isError;

  const handleDelete = () => {
    deleteMutation.mutate(numericId, {
      onSuccess: () => {
        setDeleteOpen(false);
        navigate('/books');
      },
    });
  };

  /* Tab definitions */
  const tabs: TabItem[] = book
    ? [
        { value: 'sessions', label: 'Sessions', content: <SessionsTab /> },
        { value: 'highlights', label: 'Highlights', content: <HighlightsTab /> },
        {
          value: 'rating',
          label: 'Rating & Review',
          content: <RatingReviewTab rating={book.rating} />,
        },
      ]
    : [];

  return (
    <Container maxWidth="lg" className="py-8">
      {/* Breadcrumb */}
      <Breadcrumb
        items={[
          { label: 'Library', href: '/books' },
          { label: book?.title ?? 'Book' },
        ]}
        className="mb-6"
      />

      {isLoading ? (
        <DetailSkeleton />
      ) : isError || !book ? (
        <EmptyState
          icon={BookOpen}
          title="Book not found"
          description="The book you're looking for doesn't exist or was removed."
          action={
            <Button variant="secondary" size="sm" onClick={() => navigate('/books')}>
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Back to Library
            </Button>
          }
        />
      ) : (
        <>
          {/* Book header */}
          <div className="flex flex-col gap-6 sm:flex-row sm:gap-8">
            {/* Cover */}
            <div
              className={clsx(
                'flex shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-surface-raised',
                'h-64 w-44',
              )}
            >
              {book.cover_url ? (
                <img
                  src={book.cover_url}
                  alt={`Cover of ${book.title}`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <BookOpen
                  className="h-12 w-12 text-foreground-muted/40 stroke-[1.5]"
                  aria-hidden="true"
                />
              )}
            </div>

            {/* Info */}
            <div className="flex flex-1 flex-col gap-2">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                {book.title}
              </h1>
              <p className="text-base text-foreground-muted">{book.author}</p>

              {book.isbn && (
                <p className="text-sm text-foreground-muted">
                  <span className="font-medium">ISBN:</span> {book.isbn}
                </p>
              )}

              {book.total_pages !== null && (
                <p className="text-sm text-foreground-muted">
                  <span className="font-medium">Pages:</span> {book.current_page} / {book.total_pages}
                  <span className="ml-2 text-xs">
                    ({book.progress_percent}%)
                  </span>
                </p>
              )}

              {/* Rating */}
              {book.rating !== null && book.rating > 0 && (
                <StarRating rating={book.rating} />
              )}

              {/* Shelves */}
              {book.shelves.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {book.shelves.map((shelf) => (
                    <StatusBadge key={shelf.id} variant="default">
                      {shelf.name}
                    </StatusBadge>
                  ))}
                </div>
              )}

              {/* Tags */}
              {book.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {book.tags.map((tag) => (
                    <StatusBadge key={tag.id} variant="info">
                      {tag.name}
                    </StatusBadge>
                  ))}
                </div>
              )}

              {/* Actions */}
              <div className="mt-4 flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => navigate(`/books/${book.id}/edit`)}
                >
                  <Edit className="h-4 w-4" aria-hidden="true" />
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setDeleteOpen(true)}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Delete
                </Button>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="mt-10">
            <Tabs tabs={tabs} defaultValue="sessions" />
          </div>

          {/* Delete confirmation */}
          <ConfirmDialog
            open={deleteOpen}
            onOpenChange={setDeleteOpen}
            title="Delete book"
            description={`Are you sure you want to delete "${book.title}"? This action cannot be undone.`}
            confirmLabel="Delete"
            cancelLabel="Cancel"
            variant="danger"
            onConfirm={handleDelete}
            loading={deleteMutation.isPending}
          />
        </>
      )}
    </Container>
  );
};

export default BookDetailPage;
