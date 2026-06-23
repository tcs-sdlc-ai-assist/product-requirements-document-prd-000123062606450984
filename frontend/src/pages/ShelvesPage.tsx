import React, { useState } from 'react';
import clsx from 'clsx';
import { Bookmark, Hash, Plus, Edit, Trash2, Check, X } from '../components/icons';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Alert } from '../components/ui/Alert';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { TagBadge } from '../components/books/TagBadge';
import {
  useShelves,
  useCreateShelf,
  useUpdateShelf,
  useDeleteShelf,
} from '../hooks/useShelves';
import {
  useTags,
  useCreateTag,
  useDeleteTag,
} from '../hooks/useTags';
import type { Shelf, Tag } from '../types';

/* ------------------------------------------------------------------ */
/*  Shelves Page                                                       */
/* ------------------------------------------------------------------ */

const ShelvesPage: React.FC = () => {
  /* ---- Shelf state ---- */
  const { data: shelves, isLoading: shelvesLoading, error: shelvesError } = useShelves();
  const createShelfMutation = useCreateShelf();
  const updateShelfMutation = useUpdateShelf();
  const deleteShelfMutation = useDeleteShelf();

  const [newShelfName, setNewShelfName] = useState('');
  const [editingShelfId, setEditingShelfId] = useState<number | null>(null);
  const [editingShelfName, setEditingShelfName] = useState('');
  const [deleteShelf, setDeleteShelf] = useState<Shelf | null>(null);

  /* ---- Tag state ---- */
  const { data: tags, isLoading: tagsLoading, error: tagsError } = useTags();
  const createTagMutation = useCreateTag();
  const deleteTagMutation = useDeleteTag();

  const [newTagName, setNewTagName] = useState('');
  const [deleteTag, setDeleteTag] = useState<Tag | null>(null);

  /* ---- Shelf handlers ---- */

  const handleCreateShelf = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newShelfName.trim();
    if (!trimmed) return;
    createShelfMutation.mutate({ name: trimmed }, {
      onSuccess: () => setNewShelfName(''),
    });
  };

  const startEditShelf = (shelf: Shelf) => {
    setEditingShelfId(shelf.id);
    setEditingShelfName(shelf.name);
  };

  const cancelEditShelf = () => {
    setEditingShelfId(null);
    setEditingShelfName('');
  };

  const saveEditShelf = () => {
    if (editingShelfId === null) return;
    const trimmed = editingShelfName.trim();
    if (!trimmed) return;
    updateShelfMutation.mutate(
      { shelfId: editingShelfId, data: { name: trimmed } },
      { onSuccess: () => cancelEditShelf() },
    );
  };

  const handleEditKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      saveEditShelf();
    } else if (e.key === 'Escape') {
      cancelEditShelf();
    }
  };

  const confirmDeleteShelf = () => {
    if (!deleteShelf) return;
    deleteShelfMutation.mutate(deleteShelf.id, {
      onSuccess: () => setDeleteShelf(null),
    });
  };

  /* ---- Tag handlers ---- */

  const handleCreateTag = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTagName.trim();
    if (!trimmed) return;
    createTagMutation.mutate({ name: trimmed }, {
      onSuccess: () => setNewTagName(''),
    });
  };

  const confirmDeleteTag = () => {
    if (!deleteTag) return;
    deleteTagMutation.mutate(deleteTag.id, {
      onSuccess: () => setDeleteTag(null),
    });
  };

  /* ---- Render ---- */

  return (
    <div className="mx-auto max-w-3xl space-y-12 px-4 py-8 sm:px-6 lg:px-8">
      {/* ============================================================ */}
      {/*  Shelves Section                                              */}
      {/* ============================================================ */}
      <section aria-labelledby="shelves-heading">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Bookmark className="h-5 w-5 text-foreground-muted stroke-[1.5]" aria-hidden="true" />
            <h1 id="shelves-heading" className="text-xl font-semibold text-foreground">
              Shelves
            </h1>
          </div>
        </div>

        <p className="mt-1 text-sm text-foreground-muted">
          Organize your books into shelves. Default shelves cannot be deleted.
        </p>

        {/* Create shelf form */}
        <form
          onSubmit={handleCreateShelf}
          className="mt-6 flex items-center gap-3"
        >
          <input
            type="text"
            value={newShelfName}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setNewShelfName(e.target.value)
            }
            placeholder="New shelf name"
            aria-label="New shelf name"
            className={clsx(
              'h-9 flex-1 rounded-sm border border-border bg-surface px-3 text-sm text-foreground',
              'placeholder:text-foreground-muted',
              'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background',
            )}
          />
          <Button
            type="submit"
            variant="primary"
            size="md"
            loading={createShelfMutation.isPending}
            disabled={!newShelfName.trim()}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Shelf
          </Button>
        </form>

        {/* Error */}
        {shelvesError && (
          <Alert variant="error" className="mt-4">
            Failed to load shelves. Please try again.
          </Alert>
        )}

        {/* Loading */}
        {shelvesLoading && (
          <div className="mt-8 flex items-center justify-center">
            <LoadingSpinner size="md" />
          </div>
        )}

        {/* Shelf cards */}
        {!shelvesLoading && shelves && shelves.length > 0 && (
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {shelves.map((shelf) => (
              <Card key={shelf.id} padding="md" className="flex flex-col gap-3">
                {editingShelfId === shelf.id ? (
                  /* Inline edit mode */
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={editingShelfName}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setEditingShelfName(e.target.value)
                      }
                      onKeyDown={handleEditKeyDown}
                      autoFocus
                      className={clsx(
                        'h-8 flex-1 rounded-sm border border-border bg-surface px-2 text-sm text-foreground',
                        'focus:outline-none focus:ring-2 focus:ring-ring',
                      )}
                      aria-label="Edit shelf name"
                    />
                    <button
                      type="button"
                      onClick={saveEditShelf}
                      disabled={!editingShelfName.trim() || updateShelfMutation.isPending}
                      className={clsx(
                        'inline-flex h-7 w-7 items-center justify-center rounded-sm',
                        'text-success hover:bg-success-light',
                        'transition-colors duration-fast',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                        'disabled:opacity-50',
                      )}
                      aria-label="Save"
                    >
                      <Check className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={cancelEditShelf}
                      className={clsx(
                        'inline-flex h-7 w-7 items-center justify-center rounded-sm',
                        'text-foreground-muted hover:bg-surface-raised',
                        'transition-colors duration-fast',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      )}
                      aria-label="Cancel"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ) : (
                  /* Display mode */
                  <>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-medium text-foreground">
                          {shelf.name}
                        </h3>
                        {shelf.is_default && (
                          <StatusBadge variant="default">Default</StatusBadge>
                        )}
                      </div>

                      {!shelf.is_default && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => startEditShelf(shelf)}
                            className={clsx(
                              'inline-flex h-7 w-7 items-center justify-center rounded-sm',
                              'text-foreground-muted hover:text-foreground hover:bg-surface-raised',
                              'transition-colors duration-fast',
                              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                            )}
                            aria-label={`Edit ${shelf.name}`}
                          >
                            <Edit className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteShelf(shelf)}
                            className={clsx(
                              'inline-flex h-7 w-7 items-center justify-center rounded-sm',
                              'text-foreground-muted hover:text-error hover:bg-error-light',
                              'transition-colors duration-fast',
                              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                            )}
                            aria-label={`Delete ${shelf.name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </div>

                    <p className="text-xs text-foreground-muted">
                      {shelf.book_count} {shelf.book_count === 1 ? 'book' : 'books'}
                    </p>
                  </>
                )}
              </Card>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!shelvesLoading && shelves && shelves.length === 0 && (
          <EmptyState
            icon={Bookmark}
            title="No shelves yet"
            description="Create your first shelf to start organizing your books."
            className="mt-6"
          />
        )}
      </section>

      {/* ============================================================ */}
      {/*  Tags Section                                                 */}
      {/* ============================================================ */}
      <section aria-labelledby="tags-heading">
        <div className="flex items-center gap-2">
          <Hash className="h-5 w-5 text-foreground-muted stroke-[1.5]" aria-hidden="true" />
          <h2 id="tags-heading" className="text-xl font-semibold text-foreground">
            Tags
          </h2>
        </div>

        <p className="mt-1 text-sm text-foreground-muted">
          Label your books with tags for quick filtering.
        </p>

        {/* Create tag form */}
        <form
          onSubmit={handleCreateTag}
          className="mt-6 flex items-center gap-3"
        >
          <input
            type="text"
            value={newTagName}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setNewTagName(e.target.value)
            }
            placeholder="New tag name"
            aria-label="New tag name"
            className={clsx(
              'h-9 flex-1 rounded-sm border border-border bg-surface px-3 text-sm text-foreground',
              'placeholder:text-foreground-muted',
              'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background',
            )}
          />
          <Button
            type="submit"
            variant="primary"
            size="md"
            loading={createTagMutation.isPending}
            disabled={!newTagName.trim()}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Tag
          </Button>
        </form>

        {/* Error */}
        {tagsError && (
          <Alert variant="error" className="mt-4">
            Failed to load tags. Please try again.
          </Alert>
        )}

        {/* Loading */}
        {tagsLoading && (
          <div className="mt-8 flex items-center justify-center">
            <LoadingSpinner size="md" />
          </div>
        )}

        {/* Tag list */}
        {!tagsLoading && tags && tags.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {tags.map((tag) => (
              <div
                key={tag.id}
                className={clsx(
                  'group inline-flex items-center gap-2 rounded-md border border-border bg-surface px-3 py-2',
                  'transition-colors duration-fast',
                )}
              >
                <Hash
                  className="h-3.5 w-3.5 text-foreground-muted"
                  aria-hidden="true"
                />
                <span className="text-sm font-medium text-foreground">
                  {tag.name}
                </span>
                <span className="text-xs text-foreground-muted">
                  {tag.book_count} {tag.book_count === 1 ? 'book' : 'books'}
                </span>
                <button
                  type="button"
                  onClick={() => setDeleteTag(tag)}
                  className={clsx(
                    'ml-1 inline-flex h-5 w-5 items-center justify-center rounded-sm',
                    'text-foreground-muted opacity-0 group-hover:opacity-100',
                    'hover:text-error hover:bg-error-light',
                    'transition-all duration-fast',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:opacity-100',
                  )}
                  aria-label={`Delete tag ${tag.name}`}
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!tagsLoading && tags && tags.length === 0 && (
          <EmptyState
            icon={Hash}
            title="No tags yet"
            description="Create tags to categorize and filter your books."
            className="mt-6"
          />
        )}
      </section>

      {/* ============================================================ */}
      {/*  Confirm Dialogs                                              */}
      {/* ============================================================ */}

      {/* Delete shelf dialog */}
      <ConfirmDialog
        open={deleteShelf !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteShelf(null);
        }}
        title="Delete Shelf"
        description={
          deleteShelf
            ? `Are you sure you want to delete "${deleteShelf.name}"? Books on this shelf will not be deleted.`
            : ''
        }
        confirmLabel="Delete"
        variant="danger"
        onConfirm={confirmDeleteShelf}
        loading={deleteShelfMutation.isPending}
      />

      {/* Delete tag dialog */}
      <ConfirmDialog
        open={deleteTag !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTag(null);
        }}
        title="Delete Tag"
        description={
          deleteTag
            ? `Are you sure you want to delete the tag "${deleteTag.name}"? It will be removed from all books.`
            : ''
        }
        confirmLabel="Delete"
        variant="danger"
        onConfirm={confirmDeleteTag}
        loading={deleteTagMutation.isPending}
      />
    </div>
  );
};

export default ShelvesPage;
