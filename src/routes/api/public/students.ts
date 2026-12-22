import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers } from "@/lib/api-route";
import { loadPhoneAccess } from "@/lib/phone/access.server";

export const Route = createFileRoute("/api/public/students")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listStudents",
        summary:
          "For the consultancy's administrator only: active students with their last workout and last check-in.",
        output: z.object({
          students: z.array(
            z.object({
              id: z.uuid(),
              name: z.string(),
              anamneseDone: z.boolean(),
              lastWorkout: z.string().nullable(),
              lastCheckin: z.iso.datetime({ offset: true }).nullable(),
              weightKg: z.number().nullable(),
            }),
          ),
        }),
        handler: async ({ supabase, userId }) => {
          const access = await loadPhoneAccess(supabase, userId);
          // Row-level security also limits these reads to administrators.
          if (!access.isAdmin) throw apiError(403, "Somente administrador");
          const since = new Date(Date.now() - 90 * 86_400_000).toISOString();
          const [profiles, workouts, checkins] = await Promise.all([
            supabase
              .from("profiles")
              .select("id, full_name, weight, anamnese_completa")
              .is("archived_at", null)
              .neq("id", userId)
              .order("full_name")
              .order("id")
              .limit(300),
            supabase
              .from("workout_completions")
              .select("user_id, workout_date")
              .gte("workout_date", since.slice(0, 10))
              .order("workout_date", { ascending: false })
              .order("id", { ascending: false })
              .limit(1000),
            supabase
              .from("checkins")
              .select("user_id, created_at")
              .gte("created_at", since)
              .order("created_at", { ascending: false })
              .order("id", { ascending: false })
              .limit(1000),
          ]);
          for (const result of [profiles, workouts, checkins])
            if (result.error) throw result.error;
          const lastWorkout = new Map<string, string>();
          for (const row of workouts.data ?? [])
            if (
              row.user_id &&
              row.workout_date &&
              !lastWorkout.has(row.user_id)
            )
              lastWorkout.set(row.user_id, row.workout_date);
          const lastCheckin = new Map<string, string>();
          for (const row of checkins.data ?? [])
            if (row.user_id && row.created_at && !lastCheckin.has(row.user_id))
              lastCheckin.set(
                row.user_id,
                new Date(row.created_at).toISOString(),
              );
          return {
            students: (profiles.data ?? []).map((row) => ({
              id: row.id,
              name: row.full_name?.trim() || "Sem nome",
              anamneseDone: row.anamnese_completa === true,
              lastWorkout: lastWorkout.get(row.id) ?? null,
              lastCheckin: lastCheckin.get(row.id) ?? null,
              weightKg: row.weight != null ? Number(row.weight) : null,
            })),
          };
        },
      }),
    ),
  },
});
