import React, { useState, useEffect } from 'react';
import clsx from 'clsx';
import {
  useReminder,
  useSetReminder,
  useUpdateReminder,
} from '../../hooks/useReminder';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { FormField } from '../ui/FormField';
import { Switch } from '../ui/Switch';
import { Alert } from '../ui/Alert';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { StatusBadge } from '../ui/StatusBadge';
import { Clock, Check } from '../icons';

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const ReminderSettings: React.FC = () => {
  const { data: reminder, isLoading, isError, error } = useReminder();
  const setReminder = useSetReminder();
  const updateReminder = useUpdateReminder();

  const [time, setTime] = useState<string>('09:00');
  const [enabled, setEnabled] = useState<boolean>(true);
  const [dirty, setDirty] = useState(false);

  /* Sync local state when remote data arrives */
  useEffect(() => {
    if (reminder) {
      setTime(reminder.reminder_time);
      setEnabled(reminder.enabled);
      setDirty(false);
    }
  }, [reminder]);

  const isSaving = setReminder.isPending || updateReminder.isPending;
  const mutationError = setReminder.error ?? updateReminder.error;

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTime(e.target.value);
    setDirty(true);
  };

  const handleEnabledChange = (checked: boolean) => {
    setEnabled(checked);
    setDirty(true);
  };

  const handleSave = () => {
    if (!time) return;

    if (reminder) {
      updateReminder.mutate(
        {
          reminderId: reminder.id,
          data: { reminder_time: time, enabled },
        },
        { onSuccess: () => setDirty(false) },
      );
    } else {
      setReminder.mutate(
        { reminder_time: time, enabled },
        { onSuccess: () => setDirty(false) },
      );
    }
  };

  /* Loading state */
  if (isLoading) {
    return (
      <Card padding="lg" className="flex items-center justify-center py-12">
        <LoadingSpinner size="md" />
      </Card>
    );
  }

  /* Fetch error */
  if (isError) {
    return (
      <Card padding="lg">
        <Alert variant="error">
          {error?.message ?? 'Failed to load reminder settings.'}
        </Alert>
      </Card>
    );
  }

  return (
    <Card padding="lg" className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock
            className="h-5 w-5 text-primary-600 stroke-[1.5]"
            aria-hidden="true"
          />
          <h3 className="text-base font-semibold text-foreground">
            Daily Reminder
          </h3>
        </div>

        {reminder && (
          <StatusBadge variant={reminder.enabled ? 'success' : 'default'}>
            {reminder.enabled ? 'Active' : 'Paused'}
          </StatusBadge>
        )}
      </div>

      {/* Time picker */}
      <FormField label="Reminder time" required>
        <input
          type="time"
          value={time}
          onChange={handleTimeChange}
          className={clsx(
            'h-9 w-full rounded-sm border border-border bg-surface px-3 text-sm text-foreground',
            'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background',
            'transition-colors duration-fast',
          )}
        />
      </FormField>

      {/* Enable / disable */}
      <Switch
        checked={enabled}
        onCheckedChange={handleEnabledChange}
        label="Enable daily reminder"
      />

      {/* Mutation error */}
      {mutationError && (
        <Alert variant="error">
          {mutationError.message ?? 'Failed to save reminder.'}
        </Alert>
      )}

      {/* Save */}
      <Button
        variant="primary"
        size="md"
        onClick={handleSave}
        loading={isSaving}
        disabled={!dirty && !!reminder}
      >
        <Check className="h-4 w-4" aria-hidden="true" />
        {reminder ? 'Save changes' : 'Set reminder'}
      </Button>

      {/* Current status summary */}
      {reminder && !dirty && (
        <p className="text-xs text-foreground-muted">
          Reminder set for{' '}
          <span className="font-medium text-foreground">
            {reminder.reminder_time}
          </span>{' '}
          daily.
        </p>
      )}
    </Card>
  );
};

ReminderSettings.displayName = 'ReminderSettings';
