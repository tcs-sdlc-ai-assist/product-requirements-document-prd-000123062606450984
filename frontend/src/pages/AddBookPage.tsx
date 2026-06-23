import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { useCreateBook, useSearchExternalBooks } from '../hooks/useBooks';
import type { BookCreate, BookSearchResult } from '../types';
import { Container } from '../components/layout/Container';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { FormField } from '../components/ui/FormField';
import { SearchBar } from '../components/ui/SearchBar';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { Alert } from '../components/ui/Alert';
import { Breadcrumb } from '../components/ui/Breadcrumb';
import { BookOpen, Search, ExternalLink, Plus } from '../components/icons';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type Mode = 'search' | 'manual';

interface FormErrors {
  title?: string;
  author?: string;
}

/* ------------------------------------------------------------------ */
/*  Search result card                                                 */
/* ------------------------------------------------------------------ */

const SearchResultCard: React.FC<{
  result: BookSearchResult;
  onSelect: (result: BookSearchResult) => void;
  isAdding: boolean;
}> = ({ result, onSelect, isAdding }) => (
  <Card
    padding="sm"
    className={clsx(
      'flex flex-row gap-4',
      'transition-colors duration-fast',
      'hover:border-foreground-muted/40',
    )}
  >
    {/* Cover */}
    <div className="flex h-20 w-14 shrink-0 items-center justify-center overflow-hidden rounded-sm bg-surface-raised">
      {result.cover_url ? (
        <img
          src={result.cover_url}
          alt={`Cover of ${result.title}`}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      ) : (
        <BookOpen
          className="h-6 w-6 text-foreground-muted/40 stroke-[1.5]"
          aria-hidden="true"
        />
      )}
    </div>

    {/* Info */}
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <p className="truncate text-sm font-semibold text-foreground">
        {result.title}
      </p>
      <p className="truncate text-xs text-foreground-muted">{result.author}</p>
      {result.isbn && (
        <p className="text-xs text-foreground-muted">ISBN: {result.isbn}</p>
      )}
      <div className="flex items-center gap-2 text-xs text-foreground-muted">
        <ExternalLink className="h-3 w-3" aria-hidden="true" />
        <span>{result.source}</span>
        {result.total_pages !== null && (
          <span>· {result.total_pages} pages</span>
        )}
      </div>
    </div>

    {/* Add button */}
    <div className="flex shrink-0 items-center">
      <Button
        variant="primary"
        size="sm"
        loading={isAdding}
        onClick={() => onSelect(result)}
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        Add
      </Button>
    </div>
  </Card>
);

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

const AddBookPage: React.FC = () => {
  const navigate = useNavigate();
  const createMutation = useCreateBook();
  const searchMutation = useSearchExternalBooks();

  const [mode, setMode] = useState<Mode>('search');

  /* Search state */
  const [searchQuery, setSearchQuery] = useState('');
  const [addingIsbn, setAddingIsbn] = useState<string | null>(null);

  /* Manual form state */
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [isbn, setIsbn] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [totalPages, setTotalPages] = useState('');
  const [formErrors, setFormErrors] = useState<FormErrors>({});

  /* Search handler */
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim().length >= 2) {
      searchMutation.mutate(query.trim());
    }
  };

  /* Add from search result */
  const handleSelectResult = (result: BookSearchResult) => {
    const payload: BookCreate = {
      title: result.title,
      author: result.author,
      isbn: result.isbn ?? undefined,
      cover_url: result.cover_url ?? undefined,
      total_pages: result.total_pages ?? undefined,
    };

    setAddingIsbn(result.isbn ?? result.title);

    createMutation.mutate(payload, {
      onSuccess: (book) => {
        setAddingIsbn(null);
        navigate(`/books/${book.id}`);
      },
      onError: () => {
        setAddingIsbn(null);
      },
    });
  };

  /* Manual form validation */
  const validateForm = (): boolean => {
    const errors: FormErrors = {};
    if (!title.trim()) errors.title = 'Title is required';
    if (!author.trim()) errors.author = 'Author is required';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  /* Manual form submit */
  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const payload: BookCreate = {
      title: title.trim(),
      author: author.trim(),
      isbn: isbn.trim() || undefined,
      cover_url: coverUrl.trim() || undefined,
      total_pages: totalPages ? Number(totalPages) : undefined,
    };

    createMutation.mutate(payload, {
      onSuccess: (book) => {
        navigate(`/books/${book.id}`);
      },
    });
  };

  const searchResults = searchMutation.data?.results ?? [];

  /* Mode toggle styles */
  const modeButtonClass = (m: Mode) =>
    clsx(
      'px-4 py-2 text-sm font-medium transition-colors duration-fast rounded-sm',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
      mode === m
        ? 'bg-primary-600 text-white'
        : 'bg-surface border border-border text-foreground hover:bg-surface-raised',
    );

  return (
    <Container maxWidth="lg" className="py-8">
      {/* Breadcrumb */}
      <Breadcrumb
        items={[
          { label: 'Library', href: '/books' },
          { label: 'Add Book' },
        ]}
        className="mb-6"
      />

      <h1 className="text-2xl font-semibold tracking-tight text-foreground">
        Add Book
      </h1>

      {/* Mode toggle */}
      <div className="mt-6 flex gap-2" role="tablist" aria-label="Add book mode">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'search'}
          className={modeButtonClass('search')}
          onClick={() => setMode('search')}
        >
          Search
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'manual'}
          className={modeButtonClass('manual')}
          onClick={() => setMode('manual')}
        >
          Manual Entry
        </button>
      </div>

      {/* Error */}
      {createMutation.isError && (
        <Alert variant="error" title="Failed to add book" className="mt-4">
          {createMutation.error?.message ?? 'An unexpected error occurred.'}
        </Alert>
      )}

      {/* Search mode */}
      {mode === 'search' && (
        <div className="mt-6 flex flex-col gap-5">
          <SearchBar
            value={searchQuery}
            onChange={handleSearch}
            placeholder="Search by title, author, or ISBN…"
            className="max-w-lg"
            debounceMs={400}
          />

          {searchMutation.isPending && (
            <div className="flex items-center justify-center py-12">
              <LoadingSpinner size="md" />
            </div>
          )}

          {searchMutation.isError && (
            <Alert variant="error" title="Search failed">
              {searchMutation.error?.message ?? 'Could not search external books.'}
            </Alert>
          )}

          {!searchMutation.isPending &&
            searchMutation.isSuccess &&
            searchResults.length === 0 && (
              <EmptyState
                icon={Search}
                title="No results found"
                description="Try a different search term."
              />
            )}

          {searchResults.length > 0 && (
            <div className="flex flex-col gap-3">
              {searchResults.map((result, idx) => (
                <SearchResultCard
                  key={`${result.isbn ?? ''}-${idx}`}
                  result={result}
                  onSelect={handleSelectResult}
                  isAdding={
                    createMutation.isPending &&
                    addingIsbn === (result.isbn ?? result.title)
                  }
                />
              ))}
            </div>
          )}

          {!searchMutation.isSuccess && !searchMutation.isPending && (
            <EmptyState
              icon={Search}
              title="Search for a book"
              description="Find books from Open Library and Google Books."
            />
          )}
        </div>
      )}

      {/* Manual mode */}
      {mode === 'manual' && (
        <form
          onSubmit={handleManualSubmit}
          className="mt-6 flex max-w-lg flex-col gap-5"
          noValidate
        >
          <FormField
            label="Title"
            required
            error={formErrors.title}
          >
            <input
              type="text"
              value={title}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setTitle(e.target.value);
                if (formErrors.title) setFormErrors((p) => ({ ...p, title: undefined }));
              }}
              placeholder="Book title"
              className={clsx(
                'h-9 w-full rounded-sm border border-border bg-surface px-3 text-sm text-foreground',
                'placeholder:text-foreground-muted',
                'transition-colors duration-fast',
                'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background',
                formErrors.title && 'border-error',
              )}
            />
          </FormField>

          <FormField
            label="Author"
            required
            error={formErrors.author}
          >
            <input
              type="text"
              value={author}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setAuthor(e.target.value);
                if (formErrors.author) setFormErrors((p) => ({ ...p, author: undefined }));
              }}
              placeholder="Author name"
              className={clsx(
                'h-9 w-full rounded-sm border border-border bg-surface px-3 text-sm text-foreground',
                'placeholder:text-foreground-muted',
                'transition-colors duration-fast',
                'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background',
                formErrors.author && 'border-error',
              )}
            />
          </FormField>

          <FormField label="ISBN" hint="10 or 13 digit ISBN">
            <input
              type="text"
              value={isbn}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setIsbn(e.target.value)}
              placeholder="978-0-123456-78-9"
              className={clsx(
                'h-9 w-full rounded-sm border border-border bg-surface px-3 text-sm text-foreground',
                'placeholder:text-foreground-muted',
                'transition-colors duration-fast',
                'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background',
              )}
            />
          </FormField>

          <FormField label="Cover URL" hint="Direct link to a cover image">
            <input
              type="url"
              value={coverUrl}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCoverUrl(e.target.value)}
              placeholder="https://…"
              className={clsx(
                'h-9 w-full rounded-sm border border-border bg-surface px-3 text-sm text-foreground',
                'placeholder:text-foreground-muted',
                'transition-colors duration-fast',
                'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background',
              )}
            />
          </FormField>

          <FormField label="Total Pages">
            <input
              type="number"
              min={1}
              value={totalPages}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTotalPages(e.target.value)}
              placeholder="e.g. 320"
              className={clsx(
                'h-9 w-full rounded-sm border border-border bg-surface px-3 text-sm text-foreground',
                'placeholder:text-foreground-muted',
                'transition-colors duration-fast',
                'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background',
              )}
            />
          </FormField>

          {/* Actions */}
          <div className="flex items-center gap-3 pt-2">
            <Button
              variant="secondary"
              size="md"
              type="button"
              onClick={() => navigate('/books')}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="md"
              type="submit"
              loading={createMutation.isPending}
            >
              Add Book
            </Button>
          </div>
        </form>
      )}
    </Container>
  );
};

export default AddBookPage;
