import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { loadPhoneAccess, saoPauloDay } from "@/lib/phone/access.server";
import {
  achievementProgress,
  restDaysAllowed,
  trainingStreaks,
} from "@/lib/phone/extras";
import { isStrengthCompletion } from "@/lib/phone/protocol";

export const Route = createFileRoute("/api/public/achievements")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getAchievements",
        summary:
          "The student's training streak, totals and each achievement with its progress, counted from their real records.",
        output: z.object({
          hasAccess: z.boolean(),
          currentStreak: z.number(),
          longestStreak: z.number(),
          workouts: z.number(),
          checkins: z.number(),
          achievements: z.array(
            z.object({
              id: z.string(),
              name: z.string(),
              description: z.string(),
              requirement: z.number(),
              current: z.number(),
              unlocked: z.boolean(),
            }),
          ),
        }),
        handler: async ({ supabase, userId }) => {
          const access = await loadPhoneAccess(supabase, userId);
          if (access.level === "none")
            return {
              hasAccess: false,
              currentStreak: 0,
              longestStreak: 0,
              workouts: 0,
              checkins: 0,
              achievements: [],
            };
          const [types, streak, workouts, checkins, profile] =
            await Promise.all([
              supabase
                .from("achievement_types")
                .select("id, name, description, category, requirement_value")
                .order("category")
                .order("requirement_value")
                .order("id"),
              supabase
                .from("user_streaks")
                .select("longest_streak")
                .eq("user_id", userId)
                .maybeSingle(),
              supabase
                .from("workout_completions")
                .select("workout_name, workout_date")
                .eq("user_id", userId)
                .order("workout_date", { ascending: false })
                .order("id", { ascending: false })
                .limit(1000),
              supabase
                .from("checkins")
                .select("id", { count: "exact", head: true })
                .eq("user_id", userId),
              supabase
                .from("profiles")
                .select("created_at, dias_disponiveis")
                .eq("id", userId)
                .maybeSingle(),
            ]);
          for (const result of [types, streak, workouts, checkins, profile])
            if (result.error) throw result.error;
          // The sequence counts training days and is not broken by the rest the plan itself leaves in the week.
          const streaks = trainingStreaks(
            (workouts.data ?? []).map((row) => row.workout_date),
            saoPauloDay(),
            restDaysAllowed(profile.data?.dias_disponiveis),
          );
          const strength = (workouts.data ?? []).filter((row) =>
            isStrengthCompletion(row.workout_name),
          ).length;
          const started = profile.data?.created_at
            ? new Date(profile.data.created_at).getTime()
            : Date.now();
          const facts = {
            workouts: strength,
            checkins: checkins.count ?? 0,
            // A sequence already recorded under the older rule is never taken back.
            longestStreak: Math.max(
              streak.data?.longest_streak ?? 0,
              streaks.longest,
            ),
            daysInProgram: Math.max(
              0,
              Math.floor((Date.now() - started) / 86_400_000),
            ),
          };
          return {
            hasAccess: true,
            currentStreak: streaks.current,
            longestStreak: facts.longestStreak,
            workouts: facts.workouts,
            checkins: facts.checkins,
            achievements: achievementProgress(
              (types.data ?? []).map((type) => ({
                id: type.id,
                name: type.name,
                description: type.description ?? "",
                category: type.category ?? "",
                requirement: type.requirement_value ?? 1,
              })),
              facts,
            ),
          };
        },
      }),
    ),
  },
});
