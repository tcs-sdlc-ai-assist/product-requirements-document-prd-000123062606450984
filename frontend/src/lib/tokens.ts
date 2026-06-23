/**
 * Design-token constants for the Margin Reading Tracker.
 *
 * These mirror the CSS custom properties in styles/tokens.css so that
 * TypeScript code (charts, dynamic styles, breakpoint hooks) can reference
 * the same values without magic strings.
 */

// ---- Theme ------------------------------------------------------------------

export type Theme = 'light' | 'dark';

export const DEFAULT_THEME: Theme = 'dark';

// ---- Breakpoints (px, mobile-first) ----------------------------------------

export const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
} as const;

export type Breakpoint = keyof typeof BREAKPOINTS;

// ---- Spacing scale (4px base rhythm) ----------------------------------------

export const SPACING = {
  0: '0px',
  0.5: '2px',
  1: '4px',
  1.5: '6px',
  2: '8px',
  2.5: '10px',
  3: '12px',
  3.5: '14px',
  4: '16px',
  5: '20px',
  6: '24px',
  7: '28px',
  8: '32px',
  9: '36px',
  10: '40px',
  11: '44px',
  12: '48px',
  14: '56px',
  16: '64px',
  20: '80px',
  24: '96px',
  28: '112px',
  32: '128px',
} as const;

export type SpacingKey = keyof typeof SPACING;

// ---- Type scale (modular ~1.25) ---------------------------------------------

export const TYPE_SCALE = {
  xs: { size: '0.75rem', lineHeight: '1rem' },
  sm: { size: '0.875rem', lineHeight: '1.25rem' },
  base: { size: '1rem', lineHeight: '1.5rem' },
  lg: { size: '1.125rem', lineHeight: '1.75rem' },
  xl: { size: '1.25rem', lineHeight: '1.75rem' },
  '2xl': { size: '1.5rem', lineHeight: '2rem' },
  '3xl': { size: '1.875rem', lineHeight: '2.25rem' },
  '4xl': { size: '2.25rem', lineHeight: '2.5rem' },
} as const;

export type TypeScaleKey = keyof typeof TYPE_SCALE;

export const FONT_WEIGHTS = {
  regular: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
} as const;

export type FontWeight = keyof typeof FONT_WEIGHTS;

// ---- Color token names (CSS variable references) ----------------------------

export const COLOR_TOKENS = {
  background: 'var(--color-background)',
  surface: 'var(--color-surface)',
  surfaceRaised: 'var(--color-surface-raised)',
  foreground: 'var(--color-foreground)',
  foregroundMuted: 'var(--color-foreground-muted)',
  border: 'var(--color-border)',
  ring: 'var(--color-ring)',

  primary50: 'var(--color-primary-50)',
  primary100: 'var(--color-primary-100)',
  primary200: 'var(--color-primary-200)',
  primary300: 'var(--color-primary-300)',
  primary400: 'var(--color-primary-400)',
  primary500: 'var(--color-primary-500)',
  primary600: 'var(--color-primary-600)',
  primary700: 'var(--color-primary-700)',
  primary800: 'var(--color-primary-800)',
  primary900: 'var(--color-primary-900)',
  primary950: 'var(--color-primary-950)',

  neutral50: 'var(--color-neutral-50)',
  neutral100: 'var(--color-neutral-100)',
  neutral200: 'var(--color-neutral-200)',
  neutral300: 'var(--color-neutral-300)',
  neutral400: 'var(--color-neutral-400)',
  neutral500: 'var(--color-neutral-500)',
  neutral600: 'var(--color-neutral-600)',
  neutral700: 'var(--color-neutral-700)',
  neutral800: 'var(--color-neutral-800)',
  neutral900: 'var(--color-neutral-900)',
  neutral950: 'var(--color-neutral-950)',

  success: 'var(--color-success)',
  successForeground: 'var(--color-success-foreground)',
  successLight: 'var(--color-success-light)',

  warning: 'var(--color-warning)',
  warningForeground: 'var(--color-warning-foreground)',
  warningLight: 'var(--color-warning-light)',

  error: 'var(--color-error)',
  errorForeground: 'var(--color-error-foreground)',
  errorLight: 'var(--color-error-light)',

  info: 'var(--color-info)',
  infoForeground: 'var(--color-info-foreground)',
  infoLight: 'var(--color-info-light)',
} as const;

export type ColorToken = keyof typeof COLOR_TOKENS;

// ---- Raw color values (for JS contexts like chart libraries) ----------------

export const COLORS_LIGHT = {
  background: '#ffffff',
  surface: '#ffffff',
  surfaceRaised: '#f9fafb',
  foreground: '#111827',
  foregroundMuted: '#6b7280',
  border: '#e5e7eb',
  ring: '#6366f1',
  primary: '#6366f1',
  primaryLight: '#eef2ff',
  success: '#059669',
  warning: '#d97706',
  error: '#dc2626',
  info: '#2563eb',
} as const;

export const COLORS_DARK = {
  background: '#0a0a0a',
  surface: '#141414',
  surfaceRaised: '#1c1c1c',
  foreground: '#f5f5f5',
  foregroundMuted: '#a3a3a3',
  border: '#262626',
  ring: '#818cf8',
  primary: '#818cf8',
  primaryLight: '#1e1b4b',
  success: '#34d399',
  warning: '#fbbf24',
  error: '#f87171',
  info: '#60a5fa',
} as const;

// ---- Radius -----------------------------------------------------------------

export const RADIUS = {
  sm: '4px',
  md: '6px',
  lg: '12px',
} as const;

export type RadiusKey = keyof typeof RADIUS;

// ---- Shadows ----------------------------------------------------------------

export const SHADOWS = {
  sm: '0 1px 2px rgba(0, 0, 0, 0.05)',
  overlay: '0 4px 12px rgba(0, 0, 0, 0.1)',
} as const;

// ---- Motion -----------------------------------------------------------------

export const DURATION = {
  fast: 120,
  normal: 180,
} as const;

export const EASING = {
  out: 'cubic-bezier(0.16, 1, 0.3, 1)',
} as const;

// ---- Layout -----------------------------------------------------------------

export const MAX_CONTENT_WIDTH = '1100px';
export const SIDEBAR_WIDTH = '260px';
export const SIDEBAR_COLLAPSED_WIDTH = '64px';
export const HEADER_HEIGHT = '56px';
