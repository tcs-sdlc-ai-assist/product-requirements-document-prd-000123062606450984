import React, { useEffect, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import clsx from 'clsx';
import {
  BookOpen,
  Plus,
  Bookmark,
  Target,
  BarChart3,
  Calendar,
  X,
} from '../icons';
import type { LucideIcon } from '../icons';
import { useBreakpoint } from '../../hooks/useBreakpoint';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface SidebarProps {
  /** Whether the sidebar is open (relevant on mobile). */
  isOpen: boolean;
  /** Called to close the sidebar (e.g. overlay click, close button). */
  onClose: () => void;
}

/* ------------------------------------------------------------------ */
/*  Navigation items                                                   */
/* ------------------------------------------------------------------ */

interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Library', to: '/library', icon: BookOpen },
  { label: 'Add Book', to: '/books/add', icon: Plus },
  { label: 'Shelves', to: '/shelves', icon: Bookmark },
  { label: 'Goals', to: '/goals', icon: Target },
  { label: 'Stats', to: '/stats', icon: BarChart3 },
  { label: 'Year in Review', to: '/year-in-review', icon: Calendar },
];

/* ------------------------------------------------------------------ */
/*  Style helpers                                                      */
/* ------------------------------------------------------------------ */

const linkBase = clsx(
  'flex items-center gap-3 rounded-sm px-3 py-2 text-sm',
  'transition-colors duration-fast ease-out-expo',
);

const linkActive = 'bg-surface-raised text-foreground font-medium';
const linkInactive =
  'text-foreground-muted hover:text-foreground hover:bg-surface-raised';

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { isDesktop } = useBreakpoint();
  const sidebarRef = useRef<HTMLElement>(null);

  /* ---- Focus trap: return focus on close (mobile drawer) ---- */
  const triggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isDesktop && isOpen) {
      // Remember the element that had focus before the drawer opened
      triggerRef.current = document.activeElement as HTMLElement | null;

      // Lock body scroll
      document.body.style.overflow = 'hidden';

      return () => {
        document.body.style.overflow = '';
        triggerRef.current?.focus();
      };
    }
  }, [isDesktop, isOpen]);

  /* ---- Close on Escape ---- */
  useEffect(() => {
    if (!isDesktop && isOpen) {
      const handleKeyDown = (e: KeyboardEvent): void => {
        if (e.key === 'Escape') {
          onClose();
        }
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isDesktop, isOpen, onClose]);

  /* ---- Nav list (shared between desktop & mobile) ---- */
  const navContent = (
    <nav aria-label="Main navigation" className="flex flex-col gap-1 px-3 py-4">
      {NAV_ITEMS.map(({ label, to, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end
          onClick={() => {
            // Close drawer on navigation (mobile only)
            if (!isDesktop) onClose();
          }}
          className={({ isActive }) =>
            clsx(linkBase, isActive ? linkActive : linkInactive)
          }
        >
          <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );

  /* ---- Desktop: fixed sidebar ---- */
  if (isDesktop) {
    return (
      <aside
        ref={sidebarRef}
        className={clsx(
          'fixed left-0 top-14 bottom-0 z-30 w-60',
          'border-r border-border bg-surface',
          'overflow-y-auto',
        )}
      >
        {navContent}
      </aside>
    );
  }

  /* ---- Mobile / Tablet: off-canvas drawer ---- */
  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 transition-opacity duration-normal ease-out-expo"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Drawer */}
      <aside
        ref={sidebarRef}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        className={clsx(
          'fixed left-0 top-0 bottom-0 z-50 w-60',
          'border-r border-border bg-surface',
          'overflow-y-auto',
          'transition-transform duration-normal ease-out-expo',
          isOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        {/* Close button */}
        <div className="flex h-14 items-center justify-between border-b border-border px-4">
          <span className="flex items-center gap-2 text-foreground">
            <BookOpen className="h-5 w-5 text-primary-600" aria-hidden="true" />
            <span className="text-base font-semibold tracking-tight">Margin</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className={clsx(
              'inline-flex h-9 w-9 items-center justify-center rounded-sm',
              'text-foreground-muted hover:bg-surface-raised hover:text-foreground',
              'transition-colors duration-fast ease-out-expo',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
            )}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {navContent}
      </aside>
    </>
  );
};

Sidebar.displayName = 'Sidebar';
