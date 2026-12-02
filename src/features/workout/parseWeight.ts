/**
 * Parses a weight typed by the user. Accepts a comma or a full stop as the
 * decimal separator: an iPhone with a Finnish (or other comma) region shows
 * only "," on the decimal keypad. Returns null for anything that is not a
 * plain non-negative number.
 */
export function parseWeightInput(value: string): number | null {
  const trimmed = value.trim();
  if (!/^\d+([.,]\d+)?$/.test(trimmed)) return null;
  const parsed = Number(trimmed.replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : null;
}
