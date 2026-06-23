import React from 'react';
import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import clsx from 'clsx';
import type { LucideIcon } from '../icons';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export type DropdownMenuItemVariant = 'default' | 'danger';

export interface DropdownMenuItem {
  label: string;
  onClick: () => void;
  icon?: LucideIcon;
  variant?: DropdownMenuItemVariant;
  disabled?: boolean;
}

export interface DropdownMenuProps {
  trigger: React.ReactNode;
  items: (DropdownMenuItem | 'separator')[];
  align?: 'start' | 'center' | 'end';
  className?: string;
}

/* ------------------------------------------------------------------ */
/*  Item variant lookup                                                */
/* ------------------------------------------------------------------ */

const ITEM_VARIANT_MAP: Record<DropdownMenuItemVariant, string> = {
  default: 'text-foreground',
  danger: 'text-error',
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const DropdownMenu: React.FC<DropdownMenuProps> = ({
  trigger,
  items,
  align = 'end',
  className,
}) => (
  <DropdownMenuPrimitive.Root>
    <DropdownMenuPrimitive.Trigger asChild>
      {trigger}
    </DropdownMenuPrimitive.Trigger>

    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        align={align}
        sideOffset={6}
        className={clsx(
          'z-50 min-w-[180px] rounded-md border border-border bg-surface p-1',
          'shadow-[var(--shadow-overlay)]',
          'animate-in fade-in-0 zoom-in-95',
          'data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95',
          'data-[side=top]:slide-in-from-bottom-2',
          'data-[side=bottom]:slide-in-from-top-2',
          className,
        )}
      >
        {items.map((item, idx) => {
          if (item === 'separator') {
            return (
              <DropdownMenuPrimitive.Separator
                key={`sep-${idx}`}
                className="my-1 h-px bg-border"
              />
            );
          }

          const Icon = item.icon;
          const variant = item.variant ?? 'default';

          return (
            <DropdownMenuPrimitive.Item
              key={`${item.label}-${idx}`}
              disabled={item.disabled}
              onSelect={item.onClick}
              className={clsx(
                'relative flex cursor-pointer select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm',
                'outline-none transition-colors duration-fast',
                'data-[highlighted]:bg-surface-raised',
                'data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
                ITEM_VARIANT_MAP[variant],
              )}
            >
              {Icon && (
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              {item.label}
            </DropdownMenuPrimitive.Item>
          );
        })}
      </DropdownMenuPrimitive.Content>
    </DropdownMenuPrimitive.Portal>
  </DropdownMenuPrimitive.Root>
);

DropdownMenu.displayName = 'DropdownMenu';
