// Decides what a signed-in student may open in the phone app; mirrors the web guards (SubscriptionGuard + useEntitlements).

export type PhoneAccessLevel = "full" | "trial" | "none";

export interface AccessFacts {
  isAdmin: boolean;
  archived: boolean;
  entitlement: { access_level: string; override_level: string | null; override_expires_at: string | null } | null;
  subscription: { status: string | null; current_period_end: string | null; access_blocked: boolean | null } | null;
}

function entitlementLevel(row: AccessFacts["entitlement"], now: Date): PhoneAccessLevel {
  if (!row) return "none";
  const raw =
    row.override_level && row.override_expires_at && new Date(row.override_expires_at) > now
      ? row.override_level
      : row.access_level;
  if (raw === "full") return "full";
  if (raw === "trial_limited") return "trial";
  return "none";
}

export function resolvePhoneAccess(facts: AccessFacts, now: Date = new Date()): PhoneAccessLevel {
  if (facts.isAdmin) return "full";
  if (facts.archived) return "none";
  const sub = facts.subscription;
  if (sub?.access_blocked === true) return "none";
  const level = entitlementLevel(facts.entitlement, now);
  if (level !== "none") return level;
  const active = sub?.status === "active" || sub?.status === "trialing" || sub?.status === "free";
  const notExpired = !sub?.current_period_end || new Date(sub.current_period_end) > now;
  return sub && active && notExpired ? "full" : "none";
}
