import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { loadPhoneAccess } from "@/lib/phone/access.server";

export const Route = createFileRoute("/api/public/me")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getMe",
        summary: "The signed-in student's name, e-mail and whether their plan gives access.",
        output: z.object({
          name: z.string(),
          email: z.string().nullable(),
          hasAccess: z.boolean(),
          isAdmin: z.boolean(),
          planName: z.string().nullable(),
        }),
        handler: async ({ supabase, userId }) => {
          const [access, profile, subscription] = await Promise.all([
            loadPhoneAccess(supabase, userId),
            supabase.from("profiles").select("full_name, email").eq("id", userId).maybeSingle(),
            supabase
              .from("subscriptions")
              .select("plan_name")
              .eq("user_id", userId)
              .order("created_at", { ascending: false })
              .limit(1)
              .maybeSingle(),
          ]);
          if (profile.error) throw profile.error;
          if (subscription.error) throw subscription.error;
          return {
            name: profile.data?.full_name ?? "",
            email: profile.data?.email ?? null,
            hasAccess: access.level !== "none",
            isAdmin: access.isAdmin,
            planName: subscription.data?.plan_name ?? null,
          };
        },
      }),
    ),
  },
});
