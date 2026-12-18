import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";

import { type PhoneAccessLevel, resolvePhoneAccess } from "./access";

export interface PhoneAccess {
  level: PhoneAccessLevel;
  isAdmin: boolean;
}

// Reads as the caller, so row-level security applies to every lookup.
export async function loadPhoneAccess(supabase: SupabaseClient<Database>, userId: string): Promise<PhoneAccess> {
  const [role, profile, entitlement, subscription] = await Promise.all([
    supabase.from("user_roles").select("role").eq("user_id", userId).eq("role", "admin").maybeSingle(),
    supabase.from("profiles").select("archived_at").eq("id", userId).maybeSingle(),
    supabase
      .from("entitlements")
      .select("access_level, override_level, override_expires_at")
      .eq("user_id", userId)
      .maybeSingle(),
    supabase
      .from("subscriptions")
      .select("status, current_period_end, access_blocked")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);
  for (const result of [role, profile, entitlement, subscription]) if (result.error) throw result.error;
  const isAdmin = Boolean(role.data);
  const level = resolvePhoneAccess({
    isAdmin,
    archived: Boolean(profile.data?.archived_at),
    entitlement: entitlement.data,
    subscription: subscription.data,
  });
  return { level, isAdmin };
}

/** Today's calendar day where the consultancy operates. */
export function saoPauloDay(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(now);
}
