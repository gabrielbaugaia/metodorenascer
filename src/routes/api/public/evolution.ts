import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { loadPhoneAccess } from "@/lib/phone/access.server";

const num = (value: unknown): number | null => (typeof value === "number" && Number.isFinite(value) ? value : null);

export const Route = createFileRoute("/api/public/evolution")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getEvolution",
        summary: "The student's weight history from check-ins and their published physical assessments.",
        output: z.object({
          currentWeightKg: z.number().nullable(),
          weights: z.array(z.object({ id: z.uuid(), date: z.iso.datetime({ offset: true }), weightKg: z.number() })),
          assessments: z.array(
            z.object({
              id: z.uuid(),
              date: z.string(),
              weightKg: z.number().nullable(),
              bodyFatPct: z.number().nullable(),
              leanMassKg: z.number().nullable(),
            }),
          ),
        }),
        handler: async ({ supabase, userId }) => {
          const access = await loadPhoneAccess(supabase, userId);
          // Published reports remain available to their owner, independently of paid workout access.
          const [profile, checkins, assessments] = await Promise.all([
            access.level === "none" ? { data: null, error: null } : supabase.from("profiles").select("weight").eq("id", userId).maybeSingle(),
            access.level === "none" ? { data: [], error: null } : supabase
              .from("checkins")
              .select("id, peso_atual, data_checkin, created_at")
              .eq("user_id", userId)
              .not("peso_atual", "is", null)
              .order("created_at", { ascending: false })
              .order("id", { ascending: false })
              .limit(24),
            supabase
              .from("physical_assessments")
              .select("id, assessed_at, weight_kg, results")
              .eq("user_id", userId)
              .eq("status", "published")
              .order("assessed_at", { ascending: false })
              .order("version", { ascending: false })
              .limit(50),
          ]);
          if (profile.error) throw profile.error;
          if (checkins.error) throw checkins.error;
          if (assessments.error) throw assessments.error;
          const weights = (checkins.data ?? []).flatMap((row) => {
            const at = row.data_checkin ?? row.created_at;
            return row.peso_atual !== null && at ? [{ id: row.id, date: new Date(at).toISOString(), weightKg: Number(row.peso_atual) }] : [];
          });
          return {
            currentWeightKg: profile.data?.weight != null ? Number(profile.data.weight) : (weights[0]?.weightKg ?? null),
            weights,
            assessments: (assessments.data ?? []).map((row) => {
              const results = (row.results ?? {}) as Record<string, unknown>;
              return {
                id: row.id,
                date: row.assessed_at,
                weightKg: row.weight_kg != null ? Number(row.weight_kg) : null,
                bodyFatPct: num(results["body_fat_pct"]),
                leanMassKg: num(results["lean_mass_kg"]),
              };
            }),
          };
        },
      }),
    ),
  },
});
