// Any non-terminal billing record needs a human cancellation check before erasure.
export function needsBillingReview(statuses: readonly (string | null)[]): boolean {
  return statuses.some((status) => !status || !["canceled", "cancelled", "inactive", "expired"].includes(status.toLowerCase()));
}

export function deletionFolders(bucket: string, userId: string): string[] {
  return bucket === "client-documents" ? [userId, `hyrox/${userId}`] : [userId];
}