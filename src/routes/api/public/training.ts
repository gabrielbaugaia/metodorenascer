import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { loadPhoneAccess, saoPauloDay } from "@/lib/phone/access.server";
import { isStrengthCompletion, nextStreak, normalizeTraining, trainingForAccess } from "@/lib/phone/protocol";
import { lastLoads, performedDay, setLogRows, weekStartOf } from "@/lib/phone/sync";

const Exercise = z.object({
  name: z.string(),
  sets: z.string().nullable(),
  reps: z.string().nullable(),
  rest: z.string().nullable(),
  tips: z.string().nullable(),
  videoUrl: z.string().nullable(),
  // The heaviest set of the last day this exercise was logged, so the student sees what to beat.
  lastLoad: z.object({ weightKg: z.number(), reps: z.number(), date: z.string() }).nullable(),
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
          const [protocol, completions, logged] = await Promise.all([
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
              .gte("workout_date", weekStartOf(today))
              .lte("workout_date", today),
            supabase
              .from("workout_set_logs")
              .select("exercise_name, weight_kg, reps_done, created_at")
              .eq("user_id", userId)
              .order("created_at", { ascending: false })
              .order("id", { ascending: false })
              .limit(600),
          ]);
          if (protocol.error) throw protocol.error;
          if (completions.error) throw completions.error;
          if (logged.error) throw logged.error;
          const loads = lastLoads(logged.data ?? []);
          const days = new Set((completions.data ?? []).filter((row) => isStrengthCompletion(row.workout_name)).map((row) => row.workout_date));
          const shaped = protocol.data ? trainingForAccess(normalizeTraining(protocol.data.conteudo), access.level) : null;
          const plan =
            protocol.data && shaped
              ? {
                  id: protocol.data.id,
                  title: protocol.data.titulo,
                  ...shaped,
                  workouts: shaped.workouts.map((workout) => ({
                    ...workout,
                    exercises: workout.exercises.map((exercise) => ({ ...exercise, lastLoad: loads.get(exercise.name.trim().toLowerCase()) ?? null })),
                  })),
                }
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
          // Sent by the phone so a workout saved offline and sent again is stored once, on the day it happened.
          sessionId: z.uuid().optional(),
          performedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
          sets: z
            .array(
              z.object({
                exerciseName: z.string().trim().min(1).max(160),
                setNumber: z.number().int().min(1).max(30),
                weightKg: z.number().min(0).max(1000),
                reps: z.number().int().min(0).max(500),
              }),
            )
            .max(300)
            .optional(),
        }),
        output: z.object({ completedThisWeek: z.number(), streak: z.number() }),
        handler: async ({ input, supabase, userId }) => {
          const access = await loadPhoneAccess(supabase, userId);
          if (access.level === "none") throw apiError(403, "Plano sem acesso ao treino");
          const today = performedDay(input.performedOn, saoPauloDay());
          const weekCount = async () => {
            const week = await supabase
              .from("workout_completions")
              .select("workout_date, workout_name")
              .eq("user_id", userId)
              .gte("workout_date", weekStartOf(today));
            if (week.error) throw week.error;
            const strength = (week.data ?? []).filter((row) => isStrengthCompletion(row.workout_name));
            return new Set(strength.map((row) => row.workout_date)).size;
          };
          const streakRow = await supabase
            .from("user_streaks")
            .select("current_streak, longest_streak, last_activity_date")
            .eq("user_id", userId)
            .maybeSingle();
          if (streakRow.error) throw streakRow.error;

          if (input.sessionId) {
            // The same workout arriving again (a retry after a lost answer): it is already stored, so nothing is added.
            const replay = await supabase
              .from("workout_completions")
              .select("id")
              .eq("user_id", userId)
              .eq("session_id", input.sessionId)
              .limit(1);
            if (replay.error) throw replay.error;
            if ((replay.data ?? []).length > 0) return { completedThisWeek: await weekCount(), streak: streakRow.data?.current_streak ?? 0 };
          }

          const existing = await supabase
            .from("workout_completions")
            .select("id, workout_name")
            .eq("user_id", userId)
            .eq("workout_date", today)
            .limit(50);
          if (existing.error) throw existing.error;
          // A cardio session logged earlier that day does not take the place of the strength workout.
          if ((existing.data ?? []).some((row) => isStrengthCompletion(row.workout_name))) throw apiError(409, "Treino do dia já registrado");

          if (input.sessionId) {
            const session = await supabase.from("active_workout_sessions").insert({
              id: input.sessionId,
              user_id: userId,
              workout_name: input.workoutLabel,
              status: "finished",
              ended_at: new Date().toISOString(),
              total_duration_seconds: input.durationMinutes * 60,
            });
            // A session row left by an earlier attempt already holds its sets: they are not written twice.
            if (session.error && session.error.code !== "23505") throw session.error;
            if (!session.error && input.sets?.length) {
              const sets = await supabase.from("workout_set_logs").insert(setLogRows(userId, input.sessionId, input.sets));
              if (sets.error) throw sets.error;
            }
          }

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
            ...(input.sessionId ? { session_id: input.sessionId, total_duration_seconds: input.durationMinutes * 60 } : {}),
          });
          if (inserted.error) throw inserted.error;

          const lastActivity = streakRow.data?.last_activity_date ?? null;
          let streak = streakRow.data?.current_streak ?? 0;
          // A workout from an earlier day that arrives late does not move the sequence backwards.
          if (!lastActivity || today >= lastActivity) {
            streak = nextStreak(streak, lastActivity, today);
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
          }
          return { completedThisWeek: await weekCount(), streak };
        },
      }),
    ),
  },
});
