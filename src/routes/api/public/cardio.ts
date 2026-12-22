import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { loadPhoneAccess, saoPauloDay } from "@/lib/phone/access.server";
import { performedDay } from "@/lib/phone/sync";

const Kind = z.enum(["rua", "esteira", "bike", "eliptico", "natacao", "caminhada", "outro"]);
const Session = z.object({
  id: z.uuid(),
  date: z.string(),
  kind: z.string(),
  durationMin: z.number().nullable(),
  distanceKm: z.number().nullable(),
  kcal: z.number().nullable(),
  avgHr: z.number().nullable(),
  fasting: z.boolean(),
});

type Row = {
  id: string;
  session_date: string | null;
  cardio_type: string | null;
  duration_minutes: number | null;
  distance_km: number | null;
  calories_burned: number | null;
  avg_hr_bpm: number | null;
  fasting: boolean | null;
};
const COLUMNS = "id, session_date, cardio_type, duration_minutes, distance_km, calories_burned, avg_hr_bpm, fasting";
const toSession = (row: Row, today: string) => ({
  id: row.id,
  date: row.session_date ?? today,
  kind: row.cardio_type ?? "outro",
  durationMin: row.duration_minutes,
  distanceKm: row.distance_km !== null ? Number(row.distance_km) : null,
  kcal: row.calories_burned,
  avgHr: row.avg_hr_bpm,
  fasting: row.fasting === true,
});

export const Route = createFileRoute("/api/public/cardio")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listCardio",
        summary: "The student's most recent cardio sessions, newest first.",
        output: z.object({ hasAccess: z.boolean(), sessions: z.array(Session) }),
        handler: async ({ supabase, userId }) => {
          const access = await loadPhoneAccess(supabase, userId);
          if (access.level === "none") return { hasAccess: false, sessions: [] };
          const { data, error } = await supabase
            .from("cardio_sessions")
            .select(COLUMNS)
            .eq("user_id", userId)
            .order("session_date", { ascending: false })
            .order("created_at", { ascending: false })
            .order("id", { ascending: false })
            .limit(30);
          if (error) throw error;
          const today = saoPauloDay();
          return { hasAccess: true, sessions: (data ?? []).map((row) => toSession(row, today)) };
        },
      }),
      apiPost({
        name: "logCardio",
        summary: "Records today's cardio session; it counts toward the day's activity, apart from the strength workout.",
        input: z.object({
          kind: Kind,
          durationMin: z.number().int().min(1).max(600).optional(),
          distanceKm: z.number().min(0.1).max(300).optional(),
          kcal: z.number().int().min(1).max(10000).optional(),
          avgHr: z.number().int().min(30).max(240).optional(),
          fasting: z.boolean().optional(),
          note: z.string().trim().max(500).optional(),
          // Sent by the phone so a session saved offline and sent again is stored once, on the day it happened.
          clientId: z.uuid().optional(),
          performedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
        }),
        output: Session,
        handler: async ({ input, supabase, userId }) => {
          const access = await loadPhoneAccess(supabase, userId);
          if (access.level === "none") throw apiError(403, "Plano sem acesso ao cardio");
          if (input.durationMin === undefined && input.distanceKm === undefined) throw apiError(400, "Informe a duração ou a distância");
          const today = performedDay(input.performedOn, saoPauloDay());
          const inserted = await supabase
            .from("cardio_sessions")
            .insert({
              ...(input.clientId ? { id: input.clientId } : {}),
              user_id: userId,
              session_date: today,
              cardio_type: input.kind,
              duration_minutes: input.durationMin ?? null,
              distance_km: input.distanceKm ?? null,
              calories_burned: input.kcal ?? null,
              avg_hr_bpm: input.avgHr ?? null,
              fasting: input.fasting === true,
              notes: input.note || null,
            })
            .select(COLUMNS)
            .single();
          if (inserted.error) {
            // The same session arriving again: answer with what is stored and add nothing to the day's totals.
            if (input.clientId && inserted.error.code === "23505") {
              const stored = await supabase.from("cardio_sessions").select(COLUMNS).eq("id", input.clientId).eq("user_id", userId).maybeSingle();
              if (stored.error) throw stored.error;
              if (stored.data) return toSession(stored.data, today);
            }
            throw inserted.error;
          }

          // As on the web: the session adds to the day's exercise totals and keeps the activity record.
          if (input.durationMin !== undefined || input.kcal !== undefined) {
            const day = await supabase.from("health_daily").select("id, exercise_minutes, active_calories").eq("user_id", userId).eq("date", today).maybeSingle();
            const saved = day.error
              ? day
              : day.data
                ? await supabase
                    .from("health_daily")
                    .update({
                      exercise_minutes: (day.data.exercise_minutes ?? 0) + (input.durationMin ?? 0),
                      active_calories: (day.data.active_calories ?? 0) + (input.kcal ?? 0),
                      updated_at: new Date().toISOString(),
                    })
                    .eq("id", day.data.id)
                : await supabase
                    .from("health_daily")
                    .insert({ user_id: userId, date: today, exercise_minutes: input.durationMin ?? 0, active_calories: input.kcal ?? 0, source: "manual" });
            if (saved.error) console.error("[api] logCardio: day totals not saved", saved.error.code);
          }
          const completion = await supabase.from("workout_completions").insert({
            user_id: userId,
            workout_date: today,
            workout_name: `Aeróbico - ${input.kind}`,
            duration_minutes: input.durationMin ?? null,
            calories_burned: input.kcal ?? null,
          });
          if (completion.error) console.error("[api] logCardio: activity not saved", completion.error.code);
          return toSession(inserted.data, today);
        },
      }),
    ),
  },
});
