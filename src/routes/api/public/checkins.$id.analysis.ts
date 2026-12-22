import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { loadPhoneAccess } from "@/lib/phone/access.server";
import { analysisSections } from "@/lib/phone/extras";

const Output = z.object({
  id: z.uuid(),
  date: z.iso.datetime({ offset: true }),
  weightKg: z.number().nullable(),
  hasPhotos: z.boolean(),
  sections: z.array(
    z.object({ title: z.string(), lines: z.array(z.string()) }),
  ),
});
type Row = {
  id: string;
  peso_atual: number | null;
  notas: string | null;
  foto_url: string | null;
  data_checkin: string | null;
  created_at: string | null;
  ai_analysis: string | null;
};
const COLUMNS =
  "id, peso_atual, notas, foto_url, data_checkin, created_at, ai_analysis";

function photoPaths(stored: string | null): Record<string, string> {
  if (!stored) return {};
  try {
    const parsed: unknown = JSON.parse(stored);
    if (parsed && typeof parsed === "object")
      return Object.fromEntries(
        Object.entries(parsed as Record<string, unknown>).filter(
          (entry): entry is [string, string] => typeof entry[1] === "string",
        ),
      );
  } catch {
    // An older check-in holds one plain path.
  }
  return { frente: stored };
}
const toOutput = (row: Row, analysis: string | null) => ({
  id: row.id,
  date: new Date(
    row.data_checkin ?? row.created_at ?? Date.now(),
  ).toISOString(),
  weightKg: row.peso_atual !== null ? Number(row.peso_atual) : null,
  hasPhotos: Object.keys(photoPaths(row.foto_url)).length > 0,
  sections: analysisSections(analysis),
});

export const Route = createFileRoute("/api/public/checkins/$id/analysis")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getCheckinAnalysis",
        summary:
          "One of the student's own check-ins with the written comparison of their photos, when it exists.",
        input: z.object({ id: z.uuid() }),
        output: Output,
        handler: async ({ input, supabase, userId }) => {
          const access = await loadPhoneAccess(supabase, userId);
          if (access.level === "none")
            throw apiError(403, "Plano sem acesso ao check-in");
          const { data, error } = await supabase
            .from("checkins")
            .select(COLUMNS)
            .eq("id", input.id)
            .eq("user_id", userId)
            .maybeSingle();
          if (error) throw error;
          if (!data) throw apiError(404, "Check-in não encontrado");
          return toOutput(data, data.ai_analysis);
        },
      }),
      apiPost({
        name: "analyzeCheckin",
        summary:
          "Compares the photos of one check-in with the student's first photos and stores the written result on that check-in.",
        input: z.object({ id: z.uuid() }),
        output: Output,
        handler: async ({ input, supabase, userId }) => {
          const access = await loadPhoneAccess(supabase, userId);
          if (access.level !== "full")
            throw apiError(403, "Análise indisponível no seu plano");
          const [checkin, profile, first, health] = await Promise.all([
            supabase
              .from("checkins")
              .select(COLUMNS)
              .eq("id", input.id)
              .eq("user_id", userId)
              .maybeSingle(),
            supabase
              .from("profiles")
              .select(
                "full_name, weight, foto_frente_url, foto_lado_url, foto_costas_url",
              )
              .eq("id", userId)
              .maybeSingle(),
            supabase
              .from("checkins")
              .select("id, peso_atual, foto_url")
              .eq("user_id", userId)
              .order("created_at", { ascending: true })
              .order("id", { ascending: true })
              .limit(1)
              .maybeSingle(),
            supabase
              .from("health_daily")
              .select("hrv_ms, resting_hr, sleep_minutes, steps")
              .eq("user_id", userId)
              .gte(
                "date",
                new Date(Date.now() - 30 * 86_400_000)
                  .toISOString()
                  .slice(0, 10),
              )
              .limit(31),
          ]);
          for (const result of [checkin, profile, first, health])
            if (result.error) throw result.error;
          const row = checkin.data;
          if (!row) throw apiError(404, "Check-in não encontrado");
          if (row.ai_analysis) return toOutput(row, row.ai_analysis);
          const current = photoPaths(row.foto_url);
          if (Object.keys(current).length === 0)
            throw apiError(400, "Check-in sem fotos");

          const sign = async (
            path: string | null | undefined,
          ): Promise<string | null> => {
            if (!path) return null;
            if (path.startsWith("http")) return path;
            const { data } = await supabase.storage
              .from("body-photos")
              .createSignedUrl(path, 600);
            return data?.signedUrl ?? null;
          };
          // "Before" is the questionnaire photos, or the first check-in when it is another one.
          const firstPaths =
            first.data && first.data.id !== row.id
              ? photoPaths(first.data.foto_url)
              : {};
          const before = {
            frente: await sign(
              profile.data?.foto_frente_url ?? firstPaths["frente"],
            ),
            lado: await sign(profile.data?.foto_lado_url ?? firstPaths["lado"]),
            costas: await sign(
              profile.data?.foto_costas_url ?? firstPaths["costas"],
            ),
          };
          const after = {
            frente: await sign(current["frente"]),
            lado: await sign(current["lado"]),
            costas: await sign(current["costas"]),
          };
          const avg = (values: (number | null)[]) => {
            const valid = values.filter(
              (v): v is number => v !== null && v > 0,
            );
            return valid.length > 0
              ? Math.round(valid.reduce((a, b) => a + b, 0) / valid.length)
              : null;
          };
          const days = health.data ?? [];
          const sleep = avg(days.map((d) => d.sleep_minutes));
          const { data, error } = await supabase.functions.invoke(
            "analyze-evolution",
            {
              body: {
                anamnesePhotos: before,
                evolutionPhotos: after,
                clientData: {
                  name: profile.data?.full_name,
                  initialWeight:
                    first.data && first.data.id !== row.id
                      ? first.data.peso_atual
                      : null,
                  currentWeight: row.peso_atual,
                  notes: row.notas,
                },
                healthData:
                  days.length > 0
                    ? {
                        avgHrv: avg(days.map((d) => d.hrv_ms)),
                        avgRestingHr: avg(days.map((d) => d.resting_hr)),
                        avgSleepHours: sleep
                          ? Math.round((sleep / 60) * 10) / 10
                          : null,
                        avgSteps: avg(days.map((d) => d.steps)),
                      }
                    : null,
              },
            },
          );
          const result =
            !error && data && typeof data === "object"
              ? (data as { analysis?: unknown }).analysis
              : null;
          if (!result) throw apiError(503, "Análise indisponível agora");
          const stored =
            typeof result === "string" ? result : JSON.stringify(result);
          const saved = await supabase
            .from("checkins")
            .update({ ai_analysis: stored })
            .eq("id", row.id)
            .eq("user_id", userId);
          if (saved.error)
            console.error("[api] analyzeCheckin: not saved", saved.error.code);
          return toOutput(row, stored);
        },
      }),
    ),
  },
});
