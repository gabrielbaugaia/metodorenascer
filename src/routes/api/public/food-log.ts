import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import {
  apiError,
  apiGet,
  apiHandlers,
  apiPost,
  apiPut,
} from "@/lib/api-route";
import { loadPhoneAccess, saoPauloDay } from "@/lib/phone/access.server";
import { isJpeg } from "@/lib/phone/checkin";
import { foodTotals } from "@/lib/phone/extras";

const Meal = z.enum(["breakfast", "lunch", "dinner", "snack"]);
const Macros = {
  calories: z.number(),
  proteinG: z.number(),
  carbsG: z.number(),
  fatG: z.number(),
};
const Entry = z.object({
  id: z.uuid(),
  meal: z.string(),
  name: z.string(),
  portion: z.string(),
  ...Macros,
});
const Food = z.object({
  name: z.string().trim().min(1).max(120),
  portion: z.string().trim().max(80),
  calories: z.number().min(0).max(5000),
  proteinG: z.number().min(0).max(500),
  carbsG: z.number().min(0).max(1000),
  fatG: z.number().min(0).max(500),
});
const COLUMNS =
  "id, meal_type, food_name, portion_size, calories, protein_g, carbs_g, fat_g";
type Row = {
  id: string;
  meal_type: string | null;
  food_name: string;
  portion_size: string | null;
  calories: number | null;
  protein_g: number | null;
  carbs_g: number | null;
  fat_g: number | null;
};
const toEntry = (row: Row) => ({
  id: row.id,
  meal: row.meal_type ?? "snack",
  name: row.food_name,
  portion: row.portion_size ?? "",
  calories: Number(row.calories ?? 0),
  proteinG: Number(row.protein_g ?? 0),
  carbsG: Number(row.carbs_g ?? 0),
  fatG: Number(row.fat_g ?? 0),
});
const amount = (value: unknown) =>
  typeof value === "number" && Number.isFinite(value) && value >= 0
    ? Math.round(value * 10) / 10
    : 0;

export const Route = createFileRoute("/api/public/food-log")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getFoodDay",
        summary:
          "What the student logged eating today, the day's totals and their calorie and macro targets when set.",
        output: z.object({
          hasAccess: z.boolean(),
          date: z.string(),
          entries: z.array(Entry),
          totals: z.object(Macros),
          targets: z.object(Macros).nullable(),
        }),
        handler: async ({ supabase, userId }) => {
          const access = await loadPhoneAccess(supabase, userId);
          const date = saoPauloDay();
          const zero = { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 };
          if (access.level === "none")
            return {
              hasAccess: false,
              date,
              entries: [],
              totals: zero,
              targets: null,
            };
          const [logs, targets] = await Promise.all([
            supabase
              .from("food_logs")
              .select(COLUMNS)
              .eq("user_id", userId)
              .eq("date", date)
              .order("created_at", { ascending: true })
              .order("id", { ascending: true })
              .limit(200),
            supabase
              .from("daily_nutrition_targets")
              .select(
                "calories_target, protein_target_g, carbs_target_g, fat_target_g",
              )
              .eq("user_id", userId)
              .maybeSingle(),
          ]);
          if (logs.error) throw logs.error;
          if (targets.error) throw targets.error;
          const entries = (logs.data ?? []).map(toEntry);
          const t = targets.data;
          return {
            hasAccess: true,
            date,
            entries,
            totals: foodTotals(entries),
            targets: t
              ? {
                  calories: Number(t.calories_target ?? 0),
                  proteinG: Number(t.protein_target_g ?? 0),
                  carbsG: Number(t.carbs_target_g ?? 0),
                  fatG: Number(t.fat_target_g ?? 0),
                }
              : null,
          };
        },
      }),
      apiPost({
        name: "addFoods",
        summary: "Adds one or more foods to today's log, under one meal.",
        input: z.object({ meal: Meal, foods: z.array(Food).min(1).max(20) }),
        output: z.object({ entries: z.array(Entry) }),
        handler: async ({ input, supabase, userId }) => {
          const access = await loadPhoneAccess(supabase, userId);
          if (access.level === "none")
            throw apiError(403, "Plano sem acesso ao diário");
          const date = saoPauloDay();
          const { data, error } = await supabase
            .from("food_logs")
            .insert(
              input.foods.map((food) => ({
                user_id: userId,
                date,
                meal_type: input.meal,
                food_name: food.name,
                portion_size: food.portion,
                calories: food.calories,
                protein_g: food.proteinG,
                carbs_g: food.carbsG,
                fat_g: food.fatG,
              })),
            )
            .select(COLUMNS);
          if (error) throw error;
          return { entries: (data ?? []).map(toEntry) };
        },
      }),
      apiPut({
        name: "scanMeal",
        summary:
          "Reads a photo of a plate and returns the foods it finds with estimated portions; nothing is logged until the student confirms.",
        input: z.object({ jpegBase64: z.string().min(100).max(6_500_000) }),
        output: z.object({
          foods: z.array(
            z.object({ name: z.string(), portion: z.string(), ...Macros }),
          ),
        }),
        handler: async ({ input, supabase, userId }) => {
          const access = await loadPhoneAccess(supabase, userId);
          if (access.level === "none")
            throw apiError(403, "Plano sem acesso ao diário");
          let head: Uint8Array;
          try {
            head = Uint8Array.from(
              atob(input.jpegBase64.slice(0, 16)),
              (char) => char.charCodeAt(0),
            );
          } catch {
            throw apiError(400, "Foto ilegível");
          }
          if (!isJpeg(head))
            throw apiError(400, "A foto precisa estar em JPEG");
          const { data, error } = await supabase.functions.invoke(
            "analyze-meal-photo",
            { body: { imageBase64: input.jpegBase64 } },
          );
          if (error) throw apiError(503, "Leitura indisponível agora");
          const found =
            data &&
            typeof data === "object" &&
            Array.isArray((data as { foods?: unknown }).foods)
              ? ((data as { foods: unknown[] }).foods as Record<
                  string,
                  unknown
                >[])
              : [];
          return {
            foods: found
              .filter(
                (food) =>
                  food &&
                  typeof food["food_name"] === "string" &&
                  (food["food_name"] as string).trim(),
              )
              .slice(0, 20)
              .map((food) => ({
                name: String(food["food_name"]).trim().slice(0, 120),
                portion:
                  typeof food["portion_size"] === "string"
                    ? food["portion_size"].slice(0, 80)
                    : "",
                calories: amount(food["calories"]),
                proteinG: amount(food["protein_g"]),
                carbsG: amount(food["carbs_g"]),
                fatG: amount(food["fat_g"]),
              })),
          };
        },
      }),
    ),
  },
});
