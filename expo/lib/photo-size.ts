// A photo travels to the server as text inside one request, and the server refuses requests over 1 MB.
/** Largest photo, in base64 characters, that still fits one request with room for the rest of it. */
export const MAX_PHOTO_CHARS = 950_000;
/** Longest edge sent, in pixels: enough to read a plate or compare a physique, small enough to send on mobile data. */
export const PHOTO_EDGE = 1280;

export const fitsUpload = (base64Length: number) => base64Length > 0 && base64Length <= MAX_PHOTO_CHARS;

/** The size to shrink a photo to, keeping its proportions; null when it is already small enough. */
export function resizeTarget(width: number, height: number, maxEdge = PHOTO_EDGE): { width: number } | { height: number } | null {
  if (!(width > 0) || !(height > 0)) return null;
  if (Math.max(width, height) <= maxEdge) return null;
  return width >= height ? { width: maxEdge } : { height: maxEdge };
}

/** Compression steps tried in order until the photo fits. */
export const COMPRESSION_STEPS = [0.7, 0.5, 0.35] as const;
