import type { SupabaseClient } from "@supabase/supabase-js";

import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { Database } from "@/integrations/supabase/types";

import { deletionFolders, needsBillingReview, UNLINKED_USER_TABLES, USER_BUCKETS } from "./deletion";

async function listFiles(bucket: string, folder: string, depth = 0): Promise<string[]> {
  if (depth > 4) throw new Error("File nesting requires manual deletion");
  const paths: string[] = [];
  let offset = 0;
  while (true) {
    const { data, error } = await supabaseAdmin.storage.from(bucket).list(folder, {
      limit: 100, offset, sortBy: { column: "name", order: "asc" },
    });
    if (error) throw error;
    if (!data?.length) break;
    for (const entry of data) {
      const path = `${folder}/${entry.name}`;
      // A folder comes back without an id.
      if (entry.id === null) paths.push(...(await listFiles(bucket, path, depth + 1)));
      else paths.push(path);
    }
    offset += data.length;
  }
  return paths;
}

async function removeUserFiles(userId: string): Promise<void> {
  for (const bucket of USER_BUCKETS) {
    const paths: string[] = [];
    for (const folder of deletionFolders(bucket, userId)) paths.push(...(await listFiles(bucket, folder)));
    for (let i = 0; i < paths.length; i += 100) {
      const { error } = await supabaseAdmin.storage.from(bucket).remove(paths.slice(i, i + 100));
      if (error) throw error;
    }
  }
}

// Rows the account deletion would leave behind, erased first. Payment records are never touched here.
async function removeUnlinkedRows(userId: string): Promise<void> {
  for (const table of UNLINKED_USER_TABLES) {
    const { error } = await supabaseAdmin.from(table as "user_streaks").delete().eq("user_id", userId);
    if (error) throw error;
  }
  const referrals = await supabaseAdmin.from("referrals").delete().or(`referrer_id.eq.${userId},referred_user_id.eq.${userId}`);
  if (referrals.error) throw referrals.error;
}

/**
 * Deletes the caller's own account. `userId` must come from the verified token, never from the request.
 * The request row stays as the audit trail, and as the team's to-do when the automatic deletion cannot finish.
 */
export async function deleteStudentAccount(
  caller: SupabaseClient<Database>,
  userId: string,
): Promise<"completed" | "pending" | "forbidden"> {
  const role = await caller.from("user_roles").select("role").eq("user_id", userId).eq("role", "admin").maybeSingle();
  if (role.error) throw role.error;
  if (role.data) return "forbidden";

  const [profile, subscription, asaasSubscriptions] = await Promise.all([
    supabaseAdmin.from("profiles").select("full_name, email").eq("id", userId).maybeSingle(),
    supabaseAdmin
      .from("subscriptions")
      .select("status")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabaseAdmin.from("asaas_subscriptions").select("status").eq("user_id", userId),
  ]);
  for (const result of [profile, subscription, asaasSubscriptions]) if (result.error) throw result.error;
  const hadActivePlan = needsBillingReview((asaasSubscriptions.data ?? []).map((row) => row.status)) ||
    subscription.data?.status === "active" || subscription.data?.status === "trialing";
  const request = await supabaseAdmin
    .from("account_deletion_requests")
    .insert({
      user_id: userId,
      email: profile.data?.email ?? null,
      full_name: profile.data?.full_name ?? null,
      had_active_plan: hadActivePlan,
    })
    .select("id")
    .single();
  if (request.error) throw request.error;

  // Preserve billing identifiers and files until the team confirms cancellation.
  if (hadActivePlan) {
    const pending = await supabaseAdmin.from("account_deletion_requests")
      .update({ note: "Encerrar e confirmar a cobrança recorrente antes de excluir o cliente." })
      .eq("id", request.data.id);
    if (pending.error) throw pending.error;
    return "pending";
  }

  try {
    await removeUnlinkedRows(userId);
    await removeUserFiles(userId);
    const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);
    if (error) throw error;
  } catch (error) {
    console.error("[account] automatic deletion did not finish", error instanceof Error ? error.message : "unknown");
    await supabaseAdmin
      .from("account_deletion_requests")
      .update({ note: "Exclusão automática não concluída; concluir manualmente." })
      .eq("id", request.data.id);
    return "pending";
  }
  const completed = await supabaseAdmin
    .from("account_deletion_requests")
    .update({ status: "completed", completed_at: new Date().toISOString() })
    .eq("id", request.data.id);
  if (completed.error) throw completed.error;
  return "completed";
}
