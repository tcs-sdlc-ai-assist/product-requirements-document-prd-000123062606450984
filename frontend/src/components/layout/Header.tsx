import React from 'react';
import clsx from 'clsx';
import { BookOpen, Menu, Sun, Moon, Settings } from '../icons';
import { useTheme } from '../../contexts/ThemeContext';
import { useBreakpoint } from '../../hooks/useBreakpoint';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface HeaderProps {
  /** Called when the hamburger button is pressed (mobile only). */
  onMenuToggle: () => void;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const Header: React.FC<HeaderProps> = ({ onMenuToggle }) => {
  const { theme, toggleTheme } = useTheme();
  const { isDesktop } = useBreakpoint();

  return (
    <header
      className={clsx(
        'fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between',
        'border-b border-border bg-surface px-4',
      )}
    >
      {/* ---- Left section ---- */}
      <div className="flex items-center gap-3">
        {/* Hamburger — mobile / tablet only */}
        {!isDesktop && (
          <button
            type="button"
            onClick={onMenuToggle}
            aria-label="Toggle navigation menu"
            className={clsx(
              'inline-flex h-9 w-9 items-center justify-center rounded-sm',
              'text-foreground-muted hover:bg-surface-raised hover:text-foreground',
              'transition-colors duration-fast ease-out-expo',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
            )}
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        )}

        {/* App title */}
        <a
          href="/"
          className="flex items-center gap-2 text-foreground no-underline"
          aria-label="Margin — home"
        >
          <BookOpen className="h-5 w-5 text-primary-600" aria-hidden="true" />
          <span className="text-base font-semibold tracking-tight">Margin</span>
        </a>
      </div>

      {/* ---- Right section ---- */}
      <div className="flex items-center gap-1">
        {/* Theme toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className={clsx(
            'inline-flex h-9 w-9 items-center justify-center rounded-sm',
            'text-foreground-muted hover:bg-surface-raised hover:text-foreground',
            'transition-colors duration-fast ease-out-expo',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          )}
        >
          {theme === 'dark' ? (
            <Sun className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Moon className="h-5 w-5" aria-hidden="true" />
          )}
        </button>

        {/* Settings */}
        <button
          type="button"
          aria-label="Settings"
          className={clsx(
            'inline-flex h-9 w-9 items-center justify-center rounded-sm',
            'text-foreground-muted hover:bg-surface-raised hover:text-foreground',
            'transition-colors duration-fast ease-out-expo',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          )}
        >
          <Settings className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
};

Header.displayName = 'Header';
