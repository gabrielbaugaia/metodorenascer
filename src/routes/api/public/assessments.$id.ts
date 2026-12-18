import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers } from "@/lib/api-route";

const num = (value: unknown): number | null => (typeof value === "number" && Number.isFinite(value) ? value : null);
const measures = (value: unknown) =>
  Object.entries(value && typeof value === "object" ? (value as Record<string, unknown>) : {}).flatMap(([name, v]) => {
    const n = num(v);
    return n === null ? [] : [{ name, value: n }];
  });

const Measure = z.object({ name: z.string(), value: z.number() });

export const Route = createFileRoute("/api/public/assessments/$id")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getAssessment",
        summary: "One published physical assessment with its measurements and photos.",
        input: z.object({ id: z.uuid() }),
        output: z.object({
          id: z.uuid(),
          date: z.string(),
          weightKg: z.number().nullable(),
          heightCm: z.number().nullable(),
          bodyFatPct: z.number().nullable(),
          fatMassKg: z.number().nullable(),
          leanMassKg: z.number().nullable(),
          bmi: z.number().nullable(),
          waistHipRatio: z.number().nullable(),
          waistHeightRatio: z.number().nullable(),
          skinfoldSumMm: z.number().nullable(),
          skinfolds: z.array(Measure),
          circumferences: z.array(Measure),
          notes: z.string().nullable(),
          recommendations: z.string().nullable(),
          photos: z.array(z.object({ position: z.string(), url: z.string() })),
        }),
        handler: async ({ input, supabase, userId }) => {
          const { data, error } = await supabase
            .from("physical_assessments")
            .select("id, assessed_at, weight_kg, height_cm, skinfolds, circumferences, results, notes, recommendations")
            .eq("id", input.id)
            .eq("user_id", userId)
            .eq("status", "published")
            .maybeSingle();
          if (error) throw error;
          if (!data) throw apiError(404, "Avaliação não encontrada");
          const photoRows = await supabase
            .from("physical_assessment_photos")
            .select("position, storage_path")
            .eq("assessment_id", data.id)
            .eq("user_id", userId);
          if (photoRows.error) throw photoRows.error;
          const paths = (photoRows.data ?? []).map((row) => row.storage_path);
          const signed = paths.length
            ? await supabase.storage.from("assessment-photos").createSignedUrls(paths, 60 * 30)
            : { data: [], error: null };
          const photos = (photoRows.data ?? []).flatMap((row) => {
            const url = signed.data?.find((s) => s.path === row.storage_path)?.signedUrl;
            return url ? [{ position: row.position, url }] : [];
          });
          const results = (data.results ?? {}) as Record<string, unknown>;
          return {
            id: data.id,
            date: data.assessed_at,
            weightKg: data.weight_kg != null ? Number(data.weight_kg) : null,
            heightCm: data.height_cm != null ? Number(data.height_cm) : null,
            bodyFatPct: num(results["body_fat_pct"]),
            fatMassKg: num(results["fat_mass_kg"]),
            leanMassKg: num(results["lean_mass_kg"]),
            bmi: num(results["bmi"]),
            waistHipRatio: num(results["whr"]),
            waistHeightRatio: num(results["whtr"]),
            skinfoldSumMm: num(results["skinfold_sum"]),
            skinfolds: measures(data.skinfolds),
            circumferences: measures(data.circumferences),
            notes: data.notes,
            recommendations: data.recommendations,
            photos,
          };
        },
      }),
    ),
  },
});
