/**
 * WCAG 2.x contrast-ratio utilities.
 *
 * All color inputs are 6-digit hex strings (with or without leading '#').
 */

// Simple cache for computed contrast ratios (key = "fg|bg")
const ratioCache = new Map<string, number>();

/**
 * Parse a hex color string into its [r, g, b] components (0-255).
 */
function hexToRgb(hex: string): [number, number, number] {
  const cleaned = hex.replace(/^#/, '');
  if (cleaned.length !== 6) {
    throw new Error(`Invalid hex color: "${hex}". Expected 6-digit hex.`);
  }
  const num = parseInt(cleaned, 16);
  return [(num >> 16) & 0xff, (num >> 8) & 0xff, num & 0xff];
}

/**
 * Compute the relative luminance of a hex color per WCAG 2.x.
 * https://www.w3.org/TR/WCAG20/#relativeluminancedef
 */
export function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);

  const toLinear = (c: number): number => {
    const sRGB = c / 255;
    return sRGB <= 0.03928 ? sRGB / 12.92 : Math.pow((sRGB + 0.055) / 1.055, 2.4);
  };

  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/**
 * Compute the contrast ratio between two hex colors.
 * Returns a value ≥ 1 (e.g. 4.5, 7.0, 21.0).
 */
export function contrastRatio(hex1: string, hex2: string): number {
  const key = `${hex1}|${hex2}`;
  const cached = ratioCache.get(key);
  if (cached !== undefined) return cached;

  const l1 = relativeLuminance(hex1);
  const l2 = relativeLuminance(hex2);

  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);

  const ratio = (lighter + 0.05) / (darker + 0.05);

  ratioCache.set(key, ratio);
  // Also cache the reverse lookup
  ratioCache.set(`${hex2}|${hex1}`, ratio);

  return ratio;
}

/**
 * Check whether a foreground/background pair meets WCAG AA.
 *
 * - Normal text: ratio ≥ 4.5
 * - Large text (≥ 18pt or ≥ 14pt bold): ratio ≥ 3.0
 */
export function meetsAA(
  fg: string,
  bg: string,
  isLargeText: boolean = false,
): boolean {
  const threshold = isLargeText ? 3 : 4.5;
  return contrastRatio(fg, bg) >= threshold;
}
