import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiPost, apiPut } from "@/lib/api-route";
import { loadPhoneAccess } from "@/lib/phone/access.server";
import { CHECKIN_VIEWS, checkinPhotoPath, isJpeg, ownsCheckinPhoto, weekNumber } from "@/lib/phone/checkin";

const View = z.enum(CHECKIN_VIEWS);

export const Route = createFileRoute("/api/public/checkins")({
  server: {
    handlers: apiHandlers(
      apiPut({
        name: "uploadCheckinPhoto",
        summary: "Stores one evolution photo (front, side or back) in the student's private folder.",
        input: z.object({ view: View, jpegBase64: z.string().min(100).max(9_000_000) }),
        output: z.object({ path: z.string() }),
        handler: async ({ input, supabase, userId }) => {
          const access = await loadPhoneAccess(supabase, userId);
          if (access.level === "none") throw apiError(403, "Plano sem acesso ao check-in");
          let bytes: Uint8Array;
          try {
            bytes = Uint8Array.from(atob(input.jpegBase64), (char) => char.charCodeAt(0));
          } catch {
            throw apiError(400, "Foto ilegível");
          }
          if (!isJpeg(bytes)) throw apiError(400, "A foto precisa estar em JPEG");
          const path = checkinPhotoPath(userId, input.view, Date.now());
          const { error } = await supabase.storage.from("body-photos").upload(path, bytes, { contentType: "image/jpeg", cacheControl: "3600" });
          if (error) throw error;
          return { path };
        },
      }),
      apiPost({
        name: "createCheckin",
        summary: "Records a check-in: today's weight, a note and the photos already uploaded.",
        input: z.object({
          weightKg: z.number().min(25).max(350),
          note: z.string().trim().max(1000).optional(),
          photos: z.object({ frente: z.string().optional(), lado: z.string().optional(), costas: z.string().optional() }),
        }),
        output: z.object({ id: z.uuid(), weightKg: z.number(), date: z.iso.datetime({ offset: true }) }),
        handler: async ({ input, supabase, userId }) => {
          const access = await loadPhoneAccess(supabase, userId);
          if (access.level === "none") throw apiError(403, "Plano sem acesso ao check-in");
          const photos: Partial<Record<(typeof CHECKIN_VIEWS)[number], string>> = {};
          for (const view of CHECKIN_VIEWS) {
            const path = input.photos[view];
            if (!path) continue;
            if (!ownsCheckinPhoto(userId, view, path)) throw apiError(400, "Foto inválida");
            photos[view] = path;
          }
          if (Object.keys(photos).length === 0) throw apiError(400, "Envie pelo menos uma foto");
          const profile = await supabase.from("profiles").select("created_at").eq("id", userId).maybeSingle();
          if (profile.error) throw profile.error;
          const now = new Date();
          const inserted = await supabase
            .from("checkins")
            .insert({
              user_id: userId,
              peso_atual: input.weightKg,
              notas: input.note || null,
              // Same shape the web check-in stores: a JSON map of storage paths.
              foto_url: JSON.stringify(photos),
              semana_numero: weekNumber(profile.data?.created_at ?? null, now),
              data_checkin: now.toISOString(),
            })
            .select("id")
            .single();
          if (inserted.error) throw inserted.error;
          const [weight, activity] = await Promise.all([
            supabase.from("profiles").update({ weight: input.weightKg }).eq("id", userId),
            supabase
              .from("user_activity")
              .upsert({ user_id: userId, last_photo_submitted: now.toISOString(), last_access: now.toISOString() }, { onConflict: "user_id" }),
          ]);
          if (weight.error) console.error("[api] createCheckin: profile weight not saved", weight.error.code);
          if (activity.error) console.error("[api] createCheckin: activity not saved", activity.error.code);
          return { id: inserted.data.id, weightKg: input.weightKg, date: now.toISOString() };
        },
      }),
    ),
  },
});
