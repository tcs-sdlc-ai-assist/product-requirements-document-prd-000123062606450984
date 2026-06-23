import React, { useState } from 'react';
import { useCreateSession } from '../../hooks/useSessions';
import { useToast } from '../../contexts/ToastContext';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { FormField } from '../ui/FormField';
import { Clock, Plus } from '../icons';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface SessionLogFormProps {
  bookId: number;
  onSuccess?: () => void;
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function todayISO(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const SessionLogForm: React.FC<SessionLogFormProps> = ({
  bookId,
  onSuccess,
}) => {
  const { addToast } = useToast();
  const createSession = useCreateSession();

  const [date, setDate] = useState(todayISO());
  const [durationMinutes, setDurationMinutes] = useState('');
  const [pagesRead, setPagesRead] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  /* ---- Validation ---- */

  function validate(): boolean {
    const next: Record<string, string> = {};

    if (!date) {
      next.date = 'Date is required';
    }

    const dur = Number(durationMinutes);
    if (!durationMinutes || isNaN(dur) || dur <= 0) {
      next.duration_minutes = 'Duration must be a positive number';
    }

    const pages = Number(pagesRead);
    if (!pagesRead || isNaN(pages) || pages <= 0) {
      next.pages_read = 'Pages read must be a positive number';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  /* ---- Submit ---- */

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    const data = {
      date,
      duration_minutes: Number(durationMinutes),
      pages_read: Number(pagesRead),
    };

    // Optimistic: reset form immediately
    setDate(todayISO());
    setDurationMinutes('');
    setPagesRead('');
    setErrors({});

    createSession.mutate(
      { bookId, data },
      {
        onSuccess: () => {
          addToast({ title: 'Session logged', variant: 'success' });
          onSuccess?.();
        },
        onError: () => {
          addToast({
            title: 'Failed to log session',
            variant: 'error',
          });
        },
      },
    );
  }

  return (
    <Card className="space-y-5">
      <div className="flex items-center gap-2 text-foreground">
        <Clock className="h-5 w-5 text-foreground-muted stroke-[1.5]" aria-hidden="true" />
        <h3 className="text-sm font-semibold">Log a Reading Session</h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <FormField label="Date" required error={errors.date}>
          <input
            type="date"
            value={date}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDate(e.target.value)}
            className="h-9 w-full rounded-sm border border-border bg-surface px-3 text-sm text-foreground placeholder:text-foreground-muted focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </FormField>

        <div className="grid grid-cols-2 gap-4">
          <FormField label="Duration (min)" required error={errors.duration_minutes}>
            <input
              type="number"
              min={1}
              placeholder="30"
              value={durationMinutes}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setDurationMinutes(e.target.value)
              }
              className="h-9 w-full rounded-sm border border-border bg-surface px-3 text-sm text-foreground placeholder:text-foreground-muted focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </FormField>

          <FormField label="Pages read" required error={errors.pages_read}>
            <input
              type="number"
              min={1}
              placeholder="25"
              value={pagesRead}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setPagesRead(e.target.value)
              }
              className="h-9 w-full rounded-sm border border-border bg-surface px-3 text-sm text-foreground placeholder:text-foreground-muted focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </FormField>
        </div>

        <div className="flex justify-end">
          <Button
            type="submit"
            variant="primary"
            size="sm"
            loading={createSession.isPending}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Log Session
          </Button>
        </div>
      </form>
    </Card>
  );
};

SessionLogForm.displayName = 'SessionLogForm';
