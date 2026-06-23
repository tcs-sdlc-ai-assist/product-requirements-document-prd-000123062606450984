import { useEffect } from 'react';

/**
 * Registers global `keydown` listeners for the specified key→handler map.
 * Keys should match `KeyboardEvent.key` values (e.g. "Escape", "ArrowDown").
 *
 * Cleans up automatically on unmount or when `handlers` changes.
 */
export function useKeyboardNav(handlers: Record<string, () => void>): void {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      const handler = handlers[event.key];
      if (handler) {
        handler();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
    };
    // We intentionally depend on the handlers reference.
    // Callers should memoize with useMemo if they want stable identity.
  }, [handlers]);
}
