import React, { useState } from 'react';
import clsx from 'clsx';
import type { Goal } from '../../types';
import { useUpdateGoal } from '../../hooks/useGoals';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { FormField } from '../ui/FormField';
import { Alert } from '../ui/Alert';
import { Target, Edit, Check } from '../icons';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface GoalProgressCardProps {
  goal: Goal;
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function getEncouragingMessage(percent: number): string {
  if (percent >= 100) return 'Congratulations — you hit your goal! 🎉';
  if (percent >= 75) return 'Almost there — keep it up!';
  if (percent >= 50) return 'Halfway through — great progress!';
  if (percent >= 25) return "Nice start — you're building momentum.";
  return "Every book counts — you've got this!";
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const GoalProgressCard: React.FC<GoalProgressCardProps> = ({ goal }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTarget, setEditTarget] = useState<number>(goal.target_books);
  const [editError, setEditError] = useState<string | undefined>(undefined);

  const updateGoal = useUpdateGoal();

  const percent = Math.min(goal.progress_percent, 100);

  const handleSave = () => {
    if (editTarget < 1) {
      setEditError('Target must be at least 1 book.');
      return;
    }
    setEditError(undefined);
    updateGoal.mutate(
      { goalId: goal.id, data: { target_books: editTarget } },
      {
        onSuccess: () => {
          setIsEditing(false);
        },
      },
    );
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditTarget(goal.target_books);
    setEditError(undefined);
  };

  return (
    <Card padding="lg" className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Target
            className="h-5 w-5 text-primary-600 stroke-[1.5]"
            aria-hidden="true"
          />
          <h3 className="text-base font-semibold text-foreground">
            {goal.year} Reading Goal
          </h3>
        </div>

        {!isEditing && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setEditTarget(goal.target_books);
              setIsEditing(true);
            }}
            aria-label="Edit goal target"
          >
            <Edit className="h-4 w-4" aria-hidden="true" />
            Edit
          </Button>
        )}
      </div>

      {/* Inline edit */}
      {isEditing && (
        <div className="flex flex-col gap-3">
          <FormField label="Target books" error={editError} required>
            <input
              type="number"
              min={1}
              value={editTarget}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setEditTarget(Number(e.target.value))
              }
              className={clsx(
                'h-9 w-full rounded-sm border border-border bg-surface px-3 text-sm text-foreground',
                'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background',
                'transition-colors duration-fast',
              )}
            />
          </FormField>

          {updateGoal.isError && (
            <Alert variant="error">
              {updateGoal.error?.message ?? 'Failed to update goal.'}
            </Alert>
          )}

          <div className="flex items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              onClick={handleSave}
              loading={updateGoal.isPending}
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              Save
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleCancel}
              disabled={updateGoal.isPending}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      {/* Progress bar */}
      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between">
          <span className="text-2xl font-semibold tabular-nums text-foreground">
            {percent}%
          </span>
          <span className="text-sm text-foreground-muted">
            {goal.books_read} of {goal.target_books} books
          </span>
        </div>

        <div
          className="h-2 w-full rounded-full bg-surface-raised overflow-hidden"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Reading goal progress: ${percent}%`}
        >
          <div
            className={clsx(
              'h-full rounded-full transition-all duration-300 ease-out',
              percent >= 100 ? 'bg-success' : 'bg-primary-600',
            )}
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      {/* Encouraging message */}
      <p className="text-sm text-foreground-muted">{getEncouragingMessage(percent)}</p>
    </Card>
  );
};

GoalProgressCard.displayName = 'GoalProgressCard';
