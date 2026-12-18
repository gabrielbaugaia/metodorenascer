import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { loadPhoneAccess } from "@/lib/phone/access.server";
import { normalizeDiet } from "@/lib/phone/protocol";

const Meal = z.object({
  name: z.string(),
  time: z.string().nullable(),
  kcal: z.number().nullable(),
  proteinG: z.number().nullable(),
  carbG: z.number().nullable(),
  fatG: z.number().nullable(),
  foods: z.array(z.string()),
  swaps: z.array(z.string()),
});

export const Route = createFileRoute("/api/public/nutrition")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getNutrition",
        summary: "The student's active eating plan: daily targets and the meals of each kind of day.",
        output: z.object({
          hasAccess: z.boolean(),
          plan: z
            .object({
              id: z.uuid(),
              title: z.string(),
              daily: z.object({
                kcal: z.number().nullable(),
                proteinG: z.number().nullable(),
                carbG: z.number().nullable(),
                fatG: z.number().nullable(),
                waterL: z.number().nullable(),
              }),
              days: z.array(
                z.object({ key: z.string(), label: z.string(), kcal: z.number().nullable(), note: z.string().nullable(), meals: z.array(Meal) }),
              ),
              tips: z.array(z.string()),
              shopping: z.array(
                z.object({ category: z.string(), items: z.array(z.object({ name: z.string(), amount: z.string().nullable() })) }),
              ),
            })
            .nullable(),
        }),
        handler: async ({ supabase, userId }) => {
          const access = await loadPhoneAccess(supabase, userId);
          if (access.level === "none") return { hasAccess: false, plan: null };
          const { data, error } = await supabase
            .from("protocolos")
            .select("id, titulo, conteudo")
            .eq("user_id", userId)
            .eq("tipo", "nutricao")
            .eq("ativo", true)
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle();
          if (error) throw error;
          if (!data) return { hasAccess: true, plan: null };
          // Trial access shows the first two meals of each day, as on the web.
          const diet = normalizeDiet(data.conteudo, access.level === "trial" ? 2 : undefined);
          // The weekly shopping list is part of full access, as on the web.
          const shopping = access.level === "full" ? diet.shopping : [];
          return { hasAccess: true, plan: { id: data.id, title: data.titulo, ...diet, shopping } };
        },
      }),
    ),
  },
});
