// Rules for the photo check-in the phone app sends; kept pure so they can be tested.

export const CHECKIN_VIEWS = ["frente", "lado", "costas"] as const;
export type CheckinView = (typeof CHECKIN_VIEWS)[number];

/** A JPEG starts with FF D8 FF; anything else is refused before it reaches storage. */
export function isJpeg(bytes: Uint8Array): boolean {
  return bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

/** Where a student's check-in photo is stored: always inside their own folder. */
export function checkinPhotoPath(userId: string, view: CheckinView, stamp: number): string {
  return `${userId}/evolucao-${view}-${stamp}.jpg`;
}

/** A path counts only when it is one this student's upload produced. */
export function ownsCheckinPhoto(userId: string, view: CheckinView, path: string): boolean {
  return new RegExp(`^${userId}/evolucao-${view}-\\d{10,16}\\.jpg$`).test(path);
}

/** Weeks since the account was created, as the web check-in counts them; the first week is 1. */
export function weekNumber(createdAt: string | null, now: Date): number {
  if (!createdAt) return 1;
  const days = Math.floor((now.getTime() - new Date(createdAt).getTime()) / 86_400_000);
  return Math.max(1, Math.ceil(days / 7));
}
