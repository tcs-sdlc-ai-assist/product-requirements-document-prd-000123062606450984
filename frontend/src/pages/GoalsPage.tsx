import React, { useState } from 'react';
import clsx from 'clsx';
import type { GoalCreate } from '../types';
import { useGoal, useCreateGoal } from '../hooks/useGoals';
import { useStreak } from '../hooks/useStreak';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { FormField } from '../components/ui/FormField';
import { Alert } from '../components/ui/Alert';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { EmptyState } from '../components/ui/EmptyState';
import { GoalProgressCard } from '../components/goals/GoalProgressCard';
import { StreakDisplay } from '../components/goals/StreakDisplay';
import { ReminderSettings } from '../components/goals/ReminderSettings';
import { Target, Check } from '../components/icons';

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const CURRENT_YEAR = new Date().getFullYear();

function buildYearOptions(): number[] {
  const years: number[] = [];
  for (let y = CURRENT_YEAR; y >= CURRENT_YEAR - 5; y--) {
    years.push(y);
  }
  return years;
}

/* ------------------------------------------------------------------ */
/*  Create-goal form (shown when no goal exists for the year)          */
/* ------------------------------------------------------------------ */

interface CreateGoalFormProps {
  year: number;
}

const CreateGoalForm: React.FC<CreateGoalFormProps> = ({ year }) => {
  const [targetBooks, setTargetBooks] = useState<number>(12);
  const [formError, setFormError] = useState<string | undefined>(undefined);
  const createGoal = useCreateGoal();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (targetBooks < 1) {
      setFormError('Target must be at least 1 book.');
      return;
    }
    setFormError(undefined);

    const payload: GoalCreate = { year, target_books: targetBooks };
    createGoal.mutate(payload);
  };

  return (
    <Card padding="lg" className="flex flex-col gap-5">
      <div className="flex items-center gap-2">
        <Target
          className="h-5 w-5 text-primary-600 stroke-[1.5]"
          aria-hidden="true"
        />
        <h3 className="text-base font-semibold text-foreground">
          Set your {year} reading goal
        </h3>
      </div>

      <p className="text-sm text-foreground-muted">
        How many books do you want to read this year?
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <FormField label="Target books" error={formError} required>
          <input
            type="number"
            min={1}
            value={targetBooks}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setTargetBooks(Number(e.target.value))
            }
            className={clsx(
              'h-9 w-full rounded-sm border border-border bg-surface px-3 text-sm text-foreground',
              'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background',
              'transition-colors duration-fast',
            )}
          />
        </FormField>

        {createGoal.isError && (
          <Alert variant="error">
            {createGoal.error?.message ?? 'Failed to create goal.'}
          </Alert>
        )}

        <Button
          variant="primary"
          size="md"
          type="submit"
          loading={createGoal.isPending}
        >
          <Check className="h-4 w-4" aria-hidden="true" />
          Create goal
        </Button>
      </form>
    </Card>
  );
};

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

const GoalsPage: React.FC = () => {
  const [selectedYear, setSelectedYear] = useState<number>(CURRENT_YEAR);
  const yearOptions = buildYearOptions();

  const {
    data: goals,
    isLoading: goalsLoading,
    isError: goalsError,
    error: goalsErr,
  } = useGoal(selectedYear);

  const {
    data: streak,
    isLoading: streakLoading,
    isError: streakError,
    error: streakErr,
  } = useStreak();

  const currentGoal = goals && goals.length > 0 ? goals[0] : null;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 flex flex-col gap-10">
      {/* Page header */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Goals &amp; Streaks
        </h1>
        <p className="text-sm text-foreground-muted">
          Track your reading goals, streaks, and daily reminders.
        </p>
      </div>

      {/* Year selector */}
      <div className="flex items-center gap-3">
        <label
          htmlFor="year-select"
          className="text-sm font-medium text-foreground"
        >
          Year
        </label>
        <select
          id="year-select"
          value={selectedYear}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
            setSelectedYear(Number(e.target.value))
          }
          className={clsx(
            'h-9 rounded-sm border border-border bg-surface px-3 text-sm text-foreground',
            'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background',
            'transition-colors duration-fast',
          )}
        >
          {yearOptions.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </div>

      {/* Goal section */}
      <section aria-label="Reading goal" className="flex flex-col gap-6">
        {goalsLoading && (
          <div className="flex items-center justify-center py-12">
            <LoadingSpinner size="md" />
          </div>
        )}

        {goalsError && (
          <Alert variant="error">
            {goalsErr?.message ?? 'Failed to load goals.'}
          </Alert>
        )}

        {!goalsLoading && !goalsError && currentGoal && (
          <GoalProgressCard goal={currentGoal} />
        )}

        {!goalsLoading && !goalsError && !currentGoal && (
          <CreateGoalForm year={selectedYear} />
        )}
      </section>

      {/* Streak section */}
      <section aria-label="Reading streak" className="flex flex-col gap-6">
        {streakLoading && (
          <div className="flex items-center justify-center py-12">
            <LoadingSpinner size="md" />
          </div>
        )}

        {streakError && (
          <Alert variant="error">
            {streakErr?.message ?? 'Failed to load streak.'}
          </Alert>
        )}

        {!streakLoading && !streakError && streak && (
          <StreakDisplay streak={streak} />
        )}
      </section>

      {/* Reminder section */}
      <section aria-label="Daily reminder">
        <ReminderSettings />
      </section>
    </div>
  );
};

export default GoalsPage;
