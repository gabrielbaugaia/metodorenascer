import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { loadPhoneAccess } from "@/lib/phone/access.server";
import { decideStoreValidation, describeSubscription, readStoreValidationEnv, storeOffer } from "@/lib/phone/store";
import { verifyStorePurchase } from "@/lib/phone/store.server";

const Platform = z.enum(["ios", "android"]);

export const Route = createFileRoute("/api/public/subscription")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getSubscription",
        summary:
          "Whether the student's plan is active, where it was bought, and the plans the store sells in the app. Prices come from the store, never from here.",
        input: z.object({ platform: Platform.optional() }),
        output: z.object({
          status: z.enum(["active", "inactive", "expired"]),
          source: z.enum(["admin", "asaas", "apple", "google", "team", "none"]),
          planName: z.string().nullable(),
          endsAt: z.iso.datetime({ offset: true }).nullable(),
          purchasesReady: z.boolean(),
          plans: z.array(
            z.object({
              slug: z.string(),
              name: z.string(),
              intro: z.string(),
              features: z.array(z.string()),
              productId: z.string().nullable(),
            }),
          ),
        }),
        handler: async ({ input, supabase, userId }) => {
          const [access, subscription, asaas] = await Promise.all([
            loadPhoneAccess(supabase, userId),
            supabase
              .from("subscriptions")
              .select("current_period_end, plan_name")
              .eq("user_id", userId)
              .order("created_at", { ascending: false })
              .limit(1)
              .maybeSingle(),
            supabase.from("asaas_subscriptions").select("status, paid_until, plan_name").eq("user_id", userId).limit(20),
          ]);
          if (subscription.error) throw subscription.error;
          if (asaas.error) throw asaas.error;
          const described = describeSubscription({
            level: access.level,
            isAdmin: access.isAdmin,
            subscription: subscription.data,
            asaas: asaas.data ?? [],
            // Store purchases have no record yet: nothing is accepted until validation is switched on.
            store: [],
          });
          const offer = storeOffer(input.platform ?? null);
          const env = readStoreValidationEnv(process.env);
          const storeReady = input.platform === "ios" ? env.appleReady : input.platform === "android" ? env.googleReady : false;
          return {
            ...described,
            endsAt: described.endsAt ? new Date(described.endsAt).toISOString() : null,
            purchasesReady: offer.purchasesReady && env.enabled && storeReady,
            plans: offer.plans,
          };
        },
      }),
      apiPost({
        name: "validateStorePurchase",
        summary:
          "Confirms with Apple or Google a purchase made in the app before any access is given. Refuses everything until store validation is configured on the server.",
        input: z.object({
          platform: Platform,
          productId: z.string().trim().min(3).max(100),
          // The signed transaction (Apple) or the purchase token (Google); checked only by the store, never trusted as sent.
          proof: z.string().min(10).max(20_000),
        }),
        output: z.object({ status: z.enum(["active"]), planName: z.string().nullable() }),
        handler: async ({ input, userId }) => {
          const env = readStoreValidationEnv(process.env);
          const verified = await verifyStorePurchase(input.platform, input.productId, input.proof, env);
          const decision = decideStoreValidation({ env, platform: input.platform, productId: input.productId, userId, verified });
          if (!decision.accepted) throw apiError(decision.status, decision.reason);
          // Recording a confirmed purchase needs its own table and the stores' server notices, both pending the store
          // accounts. Until then even a confirmed purchase gives no access.
          throw apiError(503, "Ativação pela loja ainda não habilitada");
        },
      }),
    ),
  },
});
