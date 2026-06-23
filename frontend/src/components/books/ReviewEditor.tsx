import React, { useState, useEffect } from 'react';
import { useReview, useSetReview } from '../../hooks/useReviews';
import { useToast } from '../../contexts/ToastContext';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Skeleton } from '../ui/Skeleton';
import { FileText, Edit } from '../icons';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface ReviewEditorProps {
  bookId: number;
}

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const MAX_CHARS = 5000;

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const ReviewEditor: React.FC<ReviewEditorProps> = ({ bookId }) => {
  const { addToast } = useToast();
  const { data: review, isLoading } = useReview(bookId);
  const setReview = useSetReview();

  const existingText = review?.review ?? '';

  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState('');

  // Sync local state when server data arrives
  useEffect(() => {
    if (!isEditing) {
      setText(existingText);
    }
  }, [existingText, isEditing]);

  /* ---- Handlers ---- */

  function handleEdit() {
    setText(existingText);
    setIsEditing(true);
  }

  function handleCancel() {
    setText(existingText);
    setIsEditing(false);
  }

  function handleSave() {
    const trimmed = text.trim();
    if (!trimmed) return;

    setReview.mutate(
      { bookId, data: { review: trimmed } },
      {
        onSuccess: () => {
          addToast({ title: 'Review saved', variant: 'success' });
          setIsEditing(false);
        },
        onError: () => {
          addToast({ title: 'Failed to save review', variant: 'error' });
        },
      },
    );
  }

  /* ---- Loading ---- */

  if (isLoading) {
    return (
      <Card className="space-y-3">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-20 w-full" />
      </Card>
    );
  }

  /* ---- Display mode (has existing review, not editing) ---- */

  if (existingText && !isEditing) {
    return (
      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-foreground">
            <FileText
              className="h-5 w-5 text-foreground-muted stroke-[1.5]"
              aria-hidden="true"
            />
            <h3 className="text-sm font-semibold">Your Review</h3>
          </div>

          <Button variant="ghost" size="sm" onClick={handleEdit}>
            <Edit className="h-3.5 w-3.5" aria-hidden="true" />
            Edit
          </Button>
        </div>

        <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
          {existingText}
        </p>
      </Card>
    );
  }

  /* ---- Edit / create mode ---- */

  return (
    <Card className="space-y-4">
      <div className="flex items-center gap-2 text-foreground">
        <FileText
          className="h-5 w-5 text-foreground-muted stroke-[1.5]"
          aria-hidden="true"
        />
        <h3 className="text-sm font-semibold">
          {existingText ? 'Edit Review' : 'Your Review'}
        </h3>
      </div>

      <div className="space-y-2">
        <textarea
          rows={5}
          maxLength={MAX_CHARS}
          placeholder="Write a private review…"
          value={text}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
            setText(e.target.value)
          }
          className="w-full rounded-sm border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-foreground-muted leading-relaxed focus:outline-none focus:ring-2 focus:ring-ring resize-y"
          aria-label="Review text"
        />

        <p className="text-xs text-foreground-muted text-right">
          {text.length} / {MAX_CHARS}
        </p>
      </div>

      <div className="flex items-center justify-end gap-2">
        {existingText && (
          <Button variant="ghost" size="sm" onClick={handleCancel}>
            Cancel
          </Button>
        )}

        <Button
          variant="primary"
          size="sm"
          onClick={handleSave}
          loading={setReview.isPending}
          disabled={!text.trim()}
        >
          Save Review
        </Button>
      </div>
    </Card>
  );
};

ReviewEditor.displayName = 'ReviewEditor';
