import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiPost } from "@/lib/api-route";
import { loadPhoneAccess } from "@/lib/phone/access.server";

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const SOURCE = { apple: "apple_health", "health-connect": "health_connect" } as const;

export const Route = createFileRoute("/api/public/health")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "syncHealth",
        summary: "Stores the watch readings the phone read, per day, and new watch workouts.",
        input: z.object({
          source: z.enum(["apple", "health-connect"]),
          days: z
            .array(
              z.object({
                date: z.string().regex(DAY),
                steps: z.number().int().min(0).max(200000).nullable().optional(),
                activeKcal: z.number().min(0).max(20000).nullable().optional(),
                sleepMinutes: z.number().int().min(0).max(1440).nullable().optional(),
                restingHr: z.number().min(20).max(250).nullable().optional(),
                hrvMs: z.number().min(0).max(500).nullable().optional(),
                exerciseMinutes: z.number().int().min(0).max(1440).nullable().optional(),
                distanceKm: z.number().min(0).max(500).nullable().optional(),
              }),
            )
            .max(14),
          workouts: z
            .array(
              z.object({
                externalId: z.string().min(1).max(200),
                start: z.iso.datetime({ offset: true }),
                end: z.iso.datetime({ offset: true }),
                kind: z.string().trim().min(1).max(80),
                kcal: z.number().min(0).max(20000).nullable().optional(),
              }),
            )
            .max(100),
        }),
        output: z.object({ daysSaved: z.number(), workoutsSaved: z.number() }),
        handler: async ({ input, supabase, userId }) => {
          const access = await loadPhoneAccess(supabase, userId);
          if (access.level === "none") throw apiError(403, "Acompanhamento sem acesso ativo");
          const source = SOURCE[input.source];
          // Only the readings the watch has: a missing value never overwrites one already stored.
          const rows = input.days.flatMap((day) => {
            const row: Record<string, string | number> = { user_id: userId, date: day.date, source };
            if (day.steps != null) row["steps"] = day.steps;
            if (day.activeKcal != null) row["active_calories"] = Math.round(day.activeKcal);
            if (day.sleepMinutes != null) row["sleep_minutes"] = day.sleepMinutes;
            if (day.restingHr != null) row["resting_hr"] = Math.round(day.restingHr);
            if (day.hrvMs != null) row["hrv_ms"] = day.hrvMs;
            if (day.exerciseMinutes != null) row["exercise_minutes"] = day.exerciseMinutes;
            if (day.distanceKm != null) row["distance_km"] = day.distanceKm;
            return Object.keys(row).length > 3 ? [row] : [];
          });
          let daysSaved = 0;
          for (const row of rows) {
            const { error } = await supabase
              .from("health_daily")
              .upsert(row as { user_id: string; date: string }, { onConflict: "user_id,date" });
            if (error) throw error;
            daysSaved += 1;
          }

          let workoutsSaved = 0;
          if (input.workouts.length > 0) {
            const ids = input.workouts.map((w) => w.externalId);
            const known = await supabase.from("health_workouts").select("external_id").eq("user_id", userId).in("external_id", ids);
            if (known.error) throw known.error;
            const seen = new Set((known.data ?? []).map((row) => row.external_id));
            const fresh = input.workouts
              .filter((w) => !seen.has(w.externalId))
              .map((w) => ({
                user_id: userId,
                external_id: w.externalId,
                start_time: w.start,
                end_time: w.end,
                type: w.kind,
                calories: w.kcal != null ? Math.round(w.kcal) : null,
                source,
              }));
            if (fresh.length > 0) {
              const { error } = await supabase.from("health_workouts").insert(fresh);
              if (error) throw error;
              workoutsSaved = fresh.length;
            }
          }
          return { daysSaved, workoutsSaved };
        },
      }),
    ),
  },
});
