import React, { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { Hash, Plus, ChevronDown } from '../icons';
import { Checkbox } from '../ui/Checkbox';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { Button } from '../ui/Button';
import { useTags, useCreateTag, useAssignBookToTag } from '../../hooks/useTags';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface TagSelectorProps {
  bookId: number;
  currentTagIds: number[];
  className?: string;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const TagSelector: React.FC<TagSelectorProps> = ({
  bookId,
  currentTagIds,
  className,
}) => {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<number[]>(currentTagIds);
  const [newTagName, setNewTagName] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { data: tags, isLoading } = useTags();
  const createTagMutation = useCreateTag();
  const assignMutation = useAssignBookToTag();

  /* Sync parent prop when it changes */
  useEffect(() => {
    setSelected(currentTagIds);
  }, [currentTagIds]);

  /* Close on outside click */
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
        setShowCreate(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  /* Focus input when create mode opens */
  useEffect(() => {
    if (showCreate && inputRef.current) {
      inputRef.current.focus();
    }
  }, [showCreate]);

  const handleToggle = (tagId: number, checked: boolean) => {
    const next = checked
      ? [...selected, tagId]
      : selected.filter((id) => id !== tagId);
    setSelected(next);
    assignMutation.mutate({ bookId, tagIds: next });
  };

  const handleCreateTag = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTagName.trim();
    if (!trimmed) return;

    createTagMutation.mutate(
      { name: trimmed },
      {
        onSuccess: (createdTag) => {
          const next = [...selected, createdTag.id];
          setSelected(next);
          assignMutation.mutate({ bookId, tagIds: next });
          setNewTagName('');
          setShowCreate(false);
        },
      },
    );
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
        <Hash className="h-4 w-4 text-foreground-muted" aria-hidden="true" />
        <span>
          {selectedCount === 0
            ? 'Add tags'
            : `${selectedCount} ${selectedCount === 1 ? 'tag' : 'tags'}`}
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
          aria-label="Select tags"
          className={clsx(
            'absolute left-0 top-full z-30 mt-1 w-60',
            'rounded-md border border-border bg-surface py-1',
            'shadow-[var(--shadow-overlay)]',
          )}
        >
          {isLoading ? (
            <div className="flex items-center justify-center py-4">
              <LoadingSpinner size="sm" />
            </div>
          ) : (
            <>
              {tags && tags.length > 0 ? (
                <ul className="max-h-48 overflow-y-auto">
                  {tags.map((tag) => (
                    <li
                      key={tag.id}
                      role="option"
                      aria-selected={selected.includes(tag.id)}
                      className="px-3 py-1.5"
                    >
                      <Checkbox
                        checked={selected.includes(tag.id)}
                        onCheckedChange={(checked) =>
                          handleToggle(tag.id, checked)
                        }
                        label={tag.name}
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-3 py-3 text-sm text-foreground-muted">
                  No tags yet
                </p>
              )}

              {/* Divider */}
              <div className="my-1 border-t border-border" />

              {/* Create new tag */}
              {showCreate ? (
                <form
                  onSubmit={handleCreateTag}
                  className="flex items-center gap-2 px-3 py-2"
                >
                  <input
                    ref={inputRef}
                    type="text"
                    value={newTagName}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setNewTagName(e.target.value)
                    }
                    placeholder="Tag name"
                    className={clsx(
                      'h-7 flex-1 rounded-sm border border-border bg-surface px-2 text-sm text-foreground',
                      'placeholder:text-foreground-muted',
                      'focus:outline-none focus:ring-2 focus:ring-ring',
                    )}
                    aria-label="New tag name"
                  />
                  <Button
                    type="submit"
                    size="sm"
                    variant="primary"
                    loading={createTagMutation.isPending}
                    disabled={!newTagName.trim()}
                  >
                    Add
                  </Button>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowCreate(true)}
                  className={clsx(
                    'flex w-full items-center gap-2 px-3 py-2 text-sm text-foreground-muted',
                    'hover:bg-surface-raised hover:text-foreground',
                    'transition-colors duration-fast',
                  )}
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Create new tag
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

TagSelector.displayName = 'TagSelector';
