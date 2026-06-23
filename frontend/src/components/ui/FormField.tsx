import React, { useId } from 'react';
import clsx from 'clsx';
import { Label } from './Label';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface FormFieldProps {
  /** Visible label text. */
  label: string;
  /** Validation error message. */
  error?: string;
  /** Optional hint text shown below the input. */
  hint?: string;
  /** Mark the field as required. */
  required?: boolean;
  /** Explicit id for the input — auto-generated if omitted. */
  id?: string;
  /** The form control(s) to render. */
  children: React.ReactNode;
  /** Additional wrapper className. */
  className?: string;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const FormField: React.FC<FormFieldProps> = ({
  label,
  error,
  hint,
  required = false,
  id: idProp,
  children,
  className,
}) => {
  const autoId = useId();
  const fieldId = idProp ?? autoId;
  const errorId = `${fieldId}-error`;
  const hintId = `${fieldId}-hint`;

  const hasError = Boolean(error);

  /* Build describedby list */
  const describedBy = [
    hasError ? errorId : null,
    hint ? hintId : null,
  ]
    .filter(Boolean)
    .join(' ') || undefined;

  return (
    <div className={clsx('flex flex-col gap-1.5', className)}>
      {/* Label */}
      <Label htmlFor={fieldId} required={required}>
        {label}
      </Label>

      {/* Inject ARIA props into the child control */}
      {React.Children.map(children, (child) => {
        if (!React.isValidElement(child)) return child;
        return React.cloneElement(child as React.ReactElement<Record<string, unknown>>, {
          id: fieldId,
          'aria-required': required || undefined,
          'aria-invalid': hasError || undefined,
          'aria-describedby': describedBy,
        });
      })}

      {/* Hint */}
      {hint && !hasError && (
        <p id={hintId} className="text-xs text-foreground-muted">
          {hint}
        </p>
      )}

      {/* Error */}
      {hasError && (
        <p
          id={errorId}
          role="alert"
          className="text-xs text-error-foreground"
        >
          {error}
        </p>
      )}
    </div>
  );
};

FormField.displayName = 'FormField';
