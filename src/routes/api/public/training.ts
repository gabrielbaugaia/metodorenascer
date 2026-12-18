import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { loadPhoneAccess, saoPauloDay } from "@/lib/phone/access.server";
import { isStrengthCompletion, nextStreak, normalizeTraining, trainingForAccess } from "@/lib/phone/protocol";

const Exercise = z.object({
  name: z.string(),
  sets: z.string().nullable(),
  reps: z.string().nullable(),
  rest: z.string().nullable(),
  tips: z.string().nullable(),
  videoUrl: z.string().nullable(),
});

const Workout = z.object({
  key: z.string(),
  label: z.string(),
  focus: z.string().nullable(),
  durationMin: z.number().nullable(),
  exercises: z.array(Exercise),
});

const EFFORT_LABEL: Record<string, string> = { leve: "Leve", moderado: "Moderado", intenso: "Intenso", maximo: "Máximo" };

export const Route = createFileRoute("/api/public/training")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getTraining",
        summary: "The student's active training plan and this week's completed sessions.",
        output: z.object({
          hasAccess: z.boolean(),
          plan: z
            .object({ id: z.uuid(), title: z.string(), weeklyTarget: z.number().nullable(), workouts: z.array(Workout) })
            .nullable(),
          completedThisWeek: z.number(),
          doneToday: z.boolean(),
        }),
        handler: async ({ supabase, userId }) => {
          const access = await loadPhoneAccess(supabase, userId);
          if (access.level === "none") return { hasAccess: false, plan: null, completedThisWeek: 0, doneToday: false };
          const today = saoPauloDay();
          const weekStart = new Date(`${today}T12:00:00Z`);
          weekStart.setUTCDate(weekStart.getUTCDate() - ((weekStart.getUTCDay() + 6) % 7));
          const [protocol, completions] = await Promise.all([
            supabase
              .from("protocolos")
              .select("id, titulo, conteudo")
              .eq("user_id", userId)
              .eq("tipo", "treino")
              .eq("ativo", true)
              .order("created_at", { ascending: false })
              .limit(1)
              .maybeSingle(),
            supabase
              .from("workout_completions")
              .select("workout_date, workout_name")
              .eq("user_id", userId)
              .gte("workout_date", weekStart.toISOString().slice(0, 10))
              .lte("workout_date", today),
          ]);
          if (protocol.error) throw protocol.error;
          if (completions.error) throw completions.error;
          const days = new Set((completions.data ?? []).filter((row) => isStrengthCompletion(row.workout_name)).map((row) => row.workout_date));
          const plan = protocol.data
            ? { id: protocol.data.id, title: protocol.data.titulo, ...trainingForAccess(normalizeTraining(protocol.data.conteudo), access.level) }
            : null;
          return { hasAccess: true, plan, completedThisWeek: days.size, doneToday: days.has(today) };
        },
      }),
      apiPost({
        name: "completeWorkout",
        summary: "Records today's session as done, once per day, with how hard it felt.",
        input: z.object({
          workoutLabel: z.string().trim().min(1).max(120),
          exercisesCompleted: z.number().int().min(0).max(100),
          durationMinutes: z.number().int().min(1).max(600),
          effort: z.enum(["leve", "moderado", "intenso", "maximo"]).optional(),
          note: z.string().trim().max(500).optional(),
        }),
        output: z.object({ completedThisWeek: z.number(), streak: z.number() }),
        handler: async ({ input, supabase, userId }) => {
          const access = await loadPhoneAccess(supabase, userId);
          if (access.level === "none") throw apiError(403, "Plano sem acesso ao treino");
          const today = saoPauloDay();
          const existing = await supabase
            .from("workout_completions")
            .select("id, workout_name")
            .eq("user_id", userId)
            .eq("workout_date", today)
            .limit(50);
          if (existing.error) throw existing.error;
          // A cardio session logged earlier today does not take the place of the strength workout.
          if ((existing.data ?? []).some((row) => isStrengthCompletion(row.workout_name))) throw apiError(409, "Treino de hoje já registrado");
          const notes = [input.effort ? `Esforço percebido: ${EFFORT_LABEL[input.effort]}` : null, input.note || null]
            .filter(Boolean)
            .join(" · ");
          const inserted = await supabase.from("workout_completions").insert({
            user_id: userId,
            workout_date: today,
            workout_name: input.workoutLabel,
            exercises_completed: input.exercisesCompleted,
            duration_minutes: input.durationMinutes,
            calories_burned: 0,
            notes: notes || null,
          });
          if (inserted.error) throw inserted.error;

          const streakRow = await supabase
            .from("user_streaks")
            .select("current_streak, longest_streak, last_activity_date")
            .eq("user_id", userId)
            .maybeSingle();
          if (streakRow.error) throw streakRow.error;
          const streak = nextStreak(streakRow.data?.current_streak ?? 0, streakRow.data?.last_activity_date ?? null, today);
          const saved = streakRow.data
            ? await supabase
                .from("user_streaks")
                .update({
                  current_streak: streak,
                  longest_streak: Math.max(streak, streakRow.data.longest_streak),
                  last_activity_date: today,
                  updated_at: new Date().toISOString(),
                })
                .eq("user_id", userId)
            : await supabase
                .from("user_streaks")
                .insert({ user_id: userId, current_streak: streak, longest_streak: streak, last_activity_date: today });
          if (saved.error) console.error("[api] completeWorkout: streak not saved", saved.error.code);

          const weekStart = new Date(`${today}T12:00:00Z`);
          weekStart.setUTCDate(weekStart.getUTCDate() - ((weekStart.getUTCDay() + 6) % 7));
          const week = await supabase
            .from("workout_completions")
            .select("workout_date, workout_name")
            .eq("user_id", userId)
            .gte("workout_date", weekStart.toISOString().slice(0, 10));
          if (week.error) throw week.error;
          const strength = (week.data ?? []).filter((row) => isStrengthCompletion(row.workout_name));
          return { completedThisWeek: new Set(strength.map((row) => row.workout_date)).size, streak };
        },
      }),
    ),
  },
});
