import type { SupabaseClient } from "@supabase/supabase-js";

import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { Database } from "@/integrations/supabase/types";

// Private buckets whose first folder is the owner's user id.
const USER_BUCKETS = [
  "body-photos",
  "assessment-photos",
  "client-documents",
  "ecg-records",
  "fitness-screenshots",
  "movement-media",
  "sis-media",
] as const;

async function listFiles(bucket: string, folder: string, depth = 0): Promise<string[]> {
  if (depth > 4) return [];
  const { data, error } = await supabaseAdmin.storage.from(bucket).list(folder, { limit: 1000 });
  if (error) throw error;
  const paths: string[] = [];
  for (const entry of data ?? []) {
    const path = `${folder}/${entry.name}`;
    // A folder comes back without an id.
    if (entry.id === null) paths.push(...(await listFiles(bucket, path, depth + 1)));
    else paths.push(path);
  }
  return paths;
}

async function removeUserFiles(userId: string): Promise<void> {
  for (const bucket of USER_BUCKETS) {
    const paths = await listFiles(bucket, userId);
    for (let i = 0; i < paths.length; i += 100) {
      const { error } = await supabaseAdmin.storage.from(bucket).remove(paths.slice(i, i + 100));
      if (error) throw error;
    }
  }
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

  const [profile, subscription] = await Promise.all([
    supabaseAdmin.from("profiles").select("full_name, email").eq("id", userId).maybeSingle(),
    supabaseAdmin
      .from("subscriptions")
      .select("status")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);
  const request = await supabaseAdmin
    .from("account_deletion_requests")
    .insert({
      user_id: userId,
      email: profile.data?.email ?? null,
      full_name: profile.data?.full_name ?? null,
      had_active_plan: subscription.data?.status === "active" || subscription.data?.status === "trialing",
    })
    .select("id")
    .single();
  if (request.error) throw request.error;

  try {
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
  await supabaseAdmin
    .from("account_deletion_requests")
    .update({ status: "completed", completed_at: new Date().toISOString() })
    .eq("id", request.data.id);
  return "completed";
}
