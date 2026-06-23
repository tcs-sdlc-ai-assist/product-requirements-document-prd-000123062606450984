import React from 'react';
import * as RadioGroupPrimitive from '@radix-ui/react-radio-group';
import clsx from 'clsx';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface RadioOption {
  value: string;
  label: string;
}

export interface RadioProps {
  options: RadioOption[];
  value?: string;
  onValueChange: (value: string) => void;
  name?: string;
  disabled?: boolean;
  className?: string;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const Radio: React.FC<RadioProps> = ({
  options,
  value,
  onValueChange,
  name,
  disabled = false,
  className,
}) => (
  <RadioGroupPrimitive.Root
    value={value}
    onValueChange={onValueChange}
    name={name}
    disabled={disabled}
    className={clsx('flex flex-col gap-2', className)}
  >
    {options.map((opt) => {
      const itemId = `radio-${name ?? 'group'}-${opt.value}`;

      return (
        <div key={opt.value} className="flex items-center gap-2">
          <RadioGroupPrimitive.Item
            id={itemId}
            value={opt.value}
            className={clsx(
              'inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-border bg-surface',
              'transition-colors duration-fast',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
              'disabled:pointer-events-none disabled:opacity-50',
              'data-[state=checked]:border-primary-600',
            )}
          >
            <RadioGroupPrimitive.Indicator className="flex items-center justify-center">
              <span className="block h-2 w-2 rounded-full bg-primary-600" />
            </RadioGroupPrimitive.Indicator>
          </RadioGroupPrimitive.Item>

          <label
            htmlFor={itemId}
            className={clsx(
              'text-sm text-foreground select-none',
              disabled && 'opacity-50',
            )}
          >
            {opt.label}
          </label>
        </div>
      );
    })}
  </RadioGroupPrimitive.Root>
);

Radio.displayName = 'Radio';
