// How a stored name is shown. The stored value is never changed: this only fixes how it reads on screen.

const SMALL = new Set(["de", "da", "do", "das", "dos", "e"]);

/** "GABRIEL BAÚ" or "gabriel baú" as people write a name. A name typed with its own capitals is kept as typed. */
export function displayName(raw: string | null | undefined): string {
  const text = (raw ?? "").trim().replace(/\s+/g, " ");
  if (!text) return "";
  if (text !== text.toUpperCase() && text !== text.toLowerCase()) return text;
  return text
    .toLowerCase()
    .split(" ")
    .map((word, i) => (i > 0 && SMALL.has(word) ? word : word.charAt(0).toUpperCase() + word.slice(1)))
    .join(" ");
}

/** A plan's name as shown: never shouted, and a free plan reads as a courtesy. Null when there is no name. */
export function planLabel(raw: string | null | undefined): string | null {
  const text = displayName(raw);
  if (!text) return null;
  if (/^(gratuito|gr[aá]tis|free)$/i.test(text)) return "Cortesia";
  return text;
}
