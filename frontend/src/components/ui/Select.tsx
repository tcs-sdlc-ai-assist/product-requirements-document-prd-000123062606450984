import React from 'react';
import * as SelectPrimitive from '@radix-ui/react-select';
import clsx from 'clsx';
import { ChevronDown, Check } from '../icons';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps {
  options: SelectOption[];
  value?: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const Select: React.FC<SelectProps> = ({
  options,
  value,
  onValueChange,
  placeholder = 'Select…',
  disabled = false,
  className,
}) => (
  <SelectPrimitive.Root
    value={value}
    onValueChange={onValueChange}
    disabled={disabled}
  >
    <SelectPrimitive.Trigger
      className={clsx(
        'inline-flex h-9 w-full items-center justify-between gap-2 rounded-sm border border-border bg-surface px-3 text-sm text-foreground',
        'placeholder:text-foreground-muted',
        'transition-colors duration-fast',
        'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background',
        'disabled:pointer-events-none disabled:opacity-50',
        className,
      )}
    >
      <SelectPrimitive.Value placeholder={placeholder} />
      <SelectPrimitive.Icon asChild>
        <ChevronDown
          className="h-4 w-4 shrink-0 text-foreground-muted"
          aria-hidden="true"
        />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>

    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        position="popper"
        sideOffset={6}
        className={clsx(
          'z-50 max-h-60 min-w-[var(--radix-select-trigger-width)] overflow-auto rounded-md border border-border bg-surface p-1',
          'shadow-[var(--shadow-overlay)]',
          'animate-in fade-in-0 zoom-in-95',
          'data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95',
          'data-[side=top]:slide-in-from-bottom-2',
          'data-[side=bottom]:slide-in-from-top-2',
        )}
      >
        <SelectPrimitive.Viewport>
          {options.map((opt) => (
            <SelectPrimitive.Item
              key={opt.value}
              value={opt.value}
              className={clsx(
                'relative flex cursor-pointer select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm text-foreground',
                'outline-none transition-colors duration-fast',
                'data-[highlighted]:bg-surface-raised',
                'data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
              )}
            >
              <SelectPrimitive.ItemIndicator className="absolute left-2 inline-flex items-center">
                <Check className="h-4 w-4" aria-hidden="true" />
              </SelectPrimitive.ItemIndicator>
              <SelectPrimitive.ItemText>{opt.label}</SelectPrimitive.ItemText>
            </SelectPrimitive.Item>
          ))}
        </SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  </SelectPrimitive.Root>
);

Select.displayName = 'Select';
