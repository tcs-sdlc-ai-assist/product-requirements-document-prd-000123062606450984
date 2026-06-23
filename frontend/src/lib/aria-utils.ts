/**
 * ARIA / accessibility helper utilities for the Margin Reading Tracker.
 */

// ---- Unique ID generator ----------------------------------------------------

let idCounter = 0;

/**
 * Generate a unique DOM-safe ID string.
 * Optionally accepts a prefix (defaults to "margin").
 */
export function generateId(prefix: string = 'margin'): string {
  idCounter += 1;
  return `${prefix}-${idCounter}`;
}

// ---- ARIA prop builder ------------------------------------------------------

export interface AriaOptions {
  required?: boolean;
  invalid?: boolean;
  describedBy?: string;
  labelledBy?: string;
  expanded?: boolean;
  controls?: string;
}

/**
 * Build a flat record of ARIA attributes from a declarative options object.
 * Only includes keys whose values are defined.
 */
export function getAriaProps(
  options: AriaOptions,
): Record<string, string> {
  const props: Record<string, string> = {};

  if (options.required !== undefined) {
    props['aria-required'] = String(options.required);
  }
  if (options.invalid !== undefined) {
    props['aria-invalid'] = String(options.invalid);
  }
  if (options.describedBy !== undefined) {
    props['aria-describedby'] = options.describedBy;
  }
  if (options.labelledBy !== undefined) {
    props['aria-labelledby'] = options.labelledBy;
  }
  if (options.expanded !== undefined) {
    props['aria-expanded'] = String(options.expanded);
  }
  if (options.controls !== undefined) {
    props['aria-controls'] = options.controls;
  }

  return props;
}

// ---- Screen-reader-only style -----------------------------------------------

/**
 * Inline style object that visually hides an element while keeping it
 * accessible to screen readers. Apply via `style={srOnly}`.
 */
export const srOnly: React.CSSProperties = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  padding: 0,
  margin: '-1px',
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  borderWidth: 0,
};

// ---- Live-region announcer --------------------------------------------------

let announcer: HTMLElement | null = null;

function getAnnouncer(priority: 'polite' | 'assertive'): HTMLElement {
  const id = `margin-sr-announcer-${priority}`;
  let el = document.getElementById(id);

  if (!el) {
    el = document.createElement('div');
    el.id = id;
    el.setAttribute('role', priority === 'assertive' ? 'alert' : 'status');
    el.setAttribute('aria-live', priority);
    el.setAttribute('aria-atomic', 'true');
    // Visually hidden
    Object.assign(el.style, {
      position: 'absolute',
      width: '1px',
      height: '1px',
      padding: '0',
      margin: '-1px',
      overflow: 'hidden',
      clip: 'rect(0, 0, 0, 0)',
      whiteSpace: 'nowrap',
      borderWidth: '0',
    });
    document.body.appendChild(el);
  }

  return el;
}

/**
 * Announce a message to screen readers via an aria-live region.
 *
 * @param message  The text to announce.
 * @param priority 'polite' (default) or 'assertive' for urgent messages.
 */
export function announceToScreenReader(
  message: string,
  priority: 'polite' | 'assertive' = 'polite',
): void {
  const el = getAnnouncer(priority);
  // Clear then set after a tick so the browser registers the change
  el.textContent = '';
  requestAnimationFrame(() => {
    el.textContent = message;
  });
}
