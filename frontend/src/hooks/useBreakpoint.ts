import { useState, useEffect } from 'react';
import { BREAKPOINTS } from '../lib/tokens';

export interface BreakpointState {
  /** Below 768 px */
  isMobile: boolean;
  /** 768 px – 1023 px */
  isTablet: boolean;
  /** 1024 px and above */
  isDesktop: boolean;
  /** Current named breakpoint */
  breakpoint: 'sm' | 'md' | 'lg' | 'xl';
}

function getBreakpoint(width: number): 'sm' | 'md' | 'lg' | 'xl' {
  if (width >= BREAKPOINTS.xl) return 'xl';
  if (width >= BREAKPOINTS.lg) return 'lg';
  if (width >= BREAKPOINTS.md) return 'md';
  return 'sm';
}

function buildState(width: number): BreakpointState {
  const bp = getBreakpoint(width);
  return {
    isMobile: bp === 'sm',
    isTablet: bp === 'md',
    isDesktop: bp === 'lg' || bp === 'xl',
    breakpoint: bp,
  };
}

/**
 * Reactive breakpoint hook that mirrors the design-token breakpoints.
 * Uses `window.matchMedia` listeners so it updates without polling.
 */
export function useBreakpoint(): BreakpointState {
  const [state, setState] = useState<BreakpointState>(() => {
    if (typeof window === 'undefined') {
      return { isMobile: false, isTablet: false, isDesktop: true, breakpoint: 'lg' };
    }
    return buildState(window.innerWidth);
  });

  useEffect(() => {
    // Create media-query listeners for each breakpoint boundary
    const queries: { mql: MediaQueryList; handler: (e: MediaQueryListEvent) => void }[] = [];

    const update = (): void => {
      setState(buildState(window.innerWidth));
    };

    // We listen on the three boundaries that matter: md, lg, xl
    const breakpointValues = [BREAKPOINTS.md, BREAKPOINTS.lg, BREAKPOINTS.xl];

    for (const px of breakpointValues) {
      const mql = window.matchMedia(`(min-width: ${px}px)`);
      const handler = (): void => update();
      mql.addEventListener('change', handler);
      queries.push({ mql, handler });
    }

    // Sync initial state
    update();

    return () => {
      for (const { mql, handler } of queries) {
        mql.removeEventListener('change', handler);
      }
    };
  }, []);

  return state;
}
