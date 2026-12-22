// Any non-terminal billing record needs a human cancellation check before erasure.
export function needsBillingReview(statuses: readonly (string | null)[]): boolean {
  return statuses.some((status) => !status || !["canceled", "cancelled", "inactive", "expired"].includes(status.toLowerCase()));
}

export function deletionFolders(bucket: string, userId: string): string[] {
  return bucket === "client-documents" ? [userId, `hyrox/${userId}`] : [userId];
}

// Private buckets whose first folder is the owner's user id.
export const USER_BUCKETS = [
  "body-photos",
  "assessment-photos",
  "client-documents",
  "ecg-records",
  "fitness-screenshots",
  "movement-media",
  "sis-media",
] as const;

/**
 * Tables that hold the student's rows without a link that removes them with the account, so deleting the account
 * alone would leave them behind. Each is erased by its user column before the account goes.
 * Every other student table is linked to the account and goes with it.
 */
export const UNLINKED_USER_TABLES = [
  "workout_set_logs",
  "workout_completions",
  "active_workout_sessions",
  "workout_notes",
  "manual_day_logs",
  "weekly_checkins",
  "saved_recipes",
  "user_achievements",
  "user_streaks",
  "user_activity",
  "user_module_access",
  "notification_preferences",
  "notification_logs",
  "push_subscriptions",
  "message_sends",
  "admin_support_alerts",
  "referral_codes",
  "invite_link_claims",
  "pending_logins",
] as const;

/** Kept on purpose after the account is gone: payment records for the legal period, and the deletion request itself. */
export const RETAINED_TABLES = ["asaas_customers", "asaas_payment_orders", "asaas_subscriptions", "account_deletion_requests"] as const;
