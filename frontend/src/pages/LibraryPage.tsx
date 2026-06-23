import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBooks } from '../hooks/useBooks';
import { useShelves } from '../hooks/useShelves';
import { useTags } from '../hooks/useTags';
import { Container } from '../components/layout/Container';
import { SearchBar } from '../components/ui/SearchBar';
import { Button } from '../components/ui/Button';
import { Pagination } from '../components/ui/Pagination';
import { EmptyState } from '../components/ui/EmptyState';
import { Skeleton } from '../components/ui/Skeleton';
import { Select } from '../components/ui/Select';
import { BookCard } from '../components/books/BookCard';
import { ImportBooksModal } from '../components/books/ImportBooksModal';
import { BookOpen, Plus, Upload } from '../components/icons';

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const PAGE_SIZE = 12;

/* ------------------------------------------------------------------ */
/*  Skeleton grid                                                      */
/* ------------------------------------------------------------------ */

const BookCardSkeleton: React.FC = () => (
  <div className="flex flex-row gap-4 rounded-md border border-border bg-surface p-3 sm:flex-col sm:gap-0">
    <Skeleton className="h-24 w-16 shrink-0 sm:h-48 sm:w-full" />
    <div className="flex flex-1 flex-col gap-2 sm:mt-3">
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-3 w-1/2" />
      <Skeleton className="h-4 w-20" />
    </div>
  </div>
);

const SkeletonGrid: React.FC = () => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
    {Array.from({ length: PAGE_SIZE }, (_, i) => (
      <BookCardSkeleton key={i} />
    ))}
  </div>
);

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

const LibraryPage: React.FC = () => {
  const navigate = useNavigate();

  /* Filters */
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [shelfId, setShelfId] = useState<number | undefined>(undefined);
  const [tagId, setTagId] = useState<number | undefined>(undefined);
  const [importOpen, setImportOpen] = useState(false);

  /* Data */
  const booksQuery = useBooks({
    search: search || undefined,
    page,
    page_size: PAGE_SIZE,
    shelf_id: shelfId,
    tag_id: tagId,
  });

  const shelvesQuery = useShelves();
  const tagsQuery = useTags();

  const books = booksQuery.data?.items ?? [];
  const total = booksQuery.data?.total ?? 0;
  const isLoading = booksQuery.isLoading;
  const isError = booksQuery.isError;

  /* Build select options */
  const shelfOptions = [
    { value: '', label: 'All shelves' },
    ...(shelvesQuery.data ?? []).map((s) => ({
      value: String(s.id),
      label: s.name,
    })),
  ];

  const tagOptions = [
    { value: '', label: 'All tags' },
    ...(tagsQuery.data ?? []).map((t) => ({
      value: String(t.id),
      label: t.name,
    })),
  ];

  /* Handlers */
  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleShelfChange = (value: string) => {
    setShelfId(value ? Number(value) : undefined);
    setPage(1);
  };

  const handleTagChange = (value: string) => {
    setTagId(value ? Number(value) : undefined);
    setPage(1);
  };

  return (
    <Container maxWidth="xl" className="py-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Library
        </h1>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setImportOpen(true)}
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            Import
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/books/new')}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Book
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchBar
          value={search}
          onChange={handleSearchChange}
          placeholder="Search books…"
          className="w-full sm:max-w-xs"
        />
        <Select
          options={shelfOptions}
          value={shelfId !== undefined ? String(shelfId) : ''}
          onValueChange={handleShelfChange}
          placeholder="All shelves"
          className="w-full sm:w-44"
        />
        <Select
          options={tagOptions}
          value={tagId !== undefined ? String(tagId) : ''}
          onValueChange={handleTagChange}
          placeholder="All tags"
          className="w-full sm:w-44"
        />
      </div>

      {/* Content */}
      <div className="mt-8">
        {isLoading ? (
          <SkeletonGrid />
        ) : isError ? (
          <EmptyState
            icon={BookOpen}
            title="Failed to load books"
            description="Something went wrong. Please try again."
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => booksQuery.refetch()}
              >
                Retry
              </Button>
            }
          />
        ) : books.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title={search || shelfId || tagId ? 'No books match your filters' : 'Your library is empty'}
            description={
              search || shelfId || tagId
                ? 'Try adjusting your search or filters.'
                : 'Add your first book to get started.'
            }
            action={
              !search && !shelfId && !tagId ? (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => navigate('/books/new')}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Add Book
                </Button>
              ) : undefined
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {books.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>

            <div className="mt-8">
              <Pagination
                page={page}
                pageSize={PAGE_SIZE}
                total={total}
                onPageChange={setPage}
              />
            </div>
          </>
        )}
      </div>

      {/* Import modal */}
      <ImportBooksModal open={importOpen} onOpenChange={setImportOpen} />
    </Container>
  );
};

export default LibraryPage;
