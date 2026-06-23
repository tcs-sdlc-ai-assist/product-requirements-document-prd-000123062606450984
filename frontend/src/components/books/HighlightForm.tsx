import React, { useState } from 'react';
import { useCreateHighlight } from '../../hooks/useHighlights';
import { useToast } from '../../contexts/ToastContext';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { FormField } from '../ui/FormField';
import { Quote, Plus } from '../icons';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface HighlightFormProps {
  bookId: number;
  onSuccess?: () => void;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const HighlightForm: React.FC<HighlightFormProps> = ({
  bookId,
  onSuccess,
}) => {
  const { addToast } = useToast();
  const createHighlight = useCreateHighlight();

  const [text, setText] = useState('');
  const [page, setPage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  /* ---- Validation ---- */

  function validate(): boolean {
    const next: Record<string, string> = {};

    if (!text.trim()) {
      next.text = 'Highlight text is required';
    }

    if (page && (isNaN(Number(page)) || Number(page) <= 0)) {
      next.page = 'Page must be a positive number';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  /* ---- Submit ---- */

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    const data: { text: string; page?: number } = {
      text: text.trim(),
    };
    if (page) {
      data.page = Number(page);
    }

    // Optimistic: reset form immediately
    setText('');
    setPage('');
    setErrors({});

    createHighlight.mutate(
      { bookId, data },
      {
        onSuccess: () => {
          addToast({ title: 'Highlight saved', variant: 'success' });
          onSuccess?.();
        },
        onError: () => {
          addToast({ title: 'Failed to save highlight', variant: 'error' });
        },
      },
    );
  }

  return (
    <Card className="space-y-5">
      <div className="flex items-center gap-2 text-foreground">
        <Quote className="h-5 w-5 text-foreground-muted stroke-[1.5]" aria-hidden="true" />
        <h3 className="text-sm font-semibold">Add a Highlight</h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <FormField label="Highlight text" required error={errors.text}>
          <textarea
            rows={3}
            placeholder="Paste or type a passage…"
            value={text}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
              setText(e.target.value)
            }
            className="w-full rounded-sm border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-foreground-muted focus:outline-none focus:ring-2 focus:ring-ring resize-y"
          />
        </FormField>

        <FormField label="Page (optional)" error={errors.page}>
          <input
            type="number"
            min={1}
            placeholder="42"
            value={page}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setPage(e.target.value)
            }
            className="h-9 w-full max-w-[120px] rounded-sm border border-border bg-surface px-3 text-sm text-foreground placeholder:text-foreground-muted focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </FormField>

        <div className="flex justify-end">
          <Button
            type="submit"
            variant="primary"
            size="sm"
            loading={createHighlight.isPending}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Save Highlight
          </Button>
        </div>
      </form>
    </Card>
  );
};

HighlightForm.displayName = 'HighlightForm';
