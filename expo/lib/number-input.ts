/** Reads a number the way people type it in Brazil ("82,5", "82.5", " 82 kg"); null when there is none. */
export function typedNumber(text: string): number | null {
  const match = /\d+(?:[.,]\d+)?/.exec(text);
  if (!match) return null;
  const value = Number.parseFloat(match[0].replace(",", "."));
  return Number.isFinite(value) ? value : null;
}
