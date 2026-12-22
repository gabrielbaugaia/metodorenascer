// Sale inside the phone app goes only through the Apple and Google stores. This file is the one place that names the
// store products, and it decides, from facts, what a subscription looks like and whether a store purchase may be accepted.
import { CONSULTORIA_PLANS } from "@/lib/consultoriaPlans";

import type { PhoneAccessLevel } from "./access";

export type StorePlatform = "ios" | "android";

/** Until the products exist in App Store Connect and in the Play Console, their identifiers stay as this marker. */
export const STORE_PRODUCT_PENDING = "[CONFIRMAR NOS CONSOLES]";

/** Product identifiers per plan and store. Replace each marker with the identifier created in the console. */
export const STORE_PRODUCT_IDS: Record<string, Record<StorePlatform, string>> = {
  start: { ios: STORE_PRODUCT_PENDING, android: STORE_PRODUCT_PENDING },
  mensal: { ios: STORE_PRODUCT_PENDING, android: STORE_PRODUCT_PENDING },
  premium: { ios: STORE_PRODUCT_PENDING, android: STORE_PRODUCT_PENDING },
};

/** A real identifier has only letters, digits, dots and underscores; the pending marker never passes. */
export function isConfiguredProductId(id: string | undefined | null): id is string {
  return typeof id === "string" && /^[A-Za-z0-9._]{3,100}$/.test(id);
}

export interface StoreOfferPlan {
  slug: string;
  name: string;
  intro: string;
  features: string[];
  productId: string | null;
}

/** The three plans as the paywall shows them. Prices are never sent: the store shows its own. */
export function storeOffer(
  platform: StorePlatform | null,
  ids: Record<string, Record<StorePlatform, string>> = STORE_PRODUCT_IDS,
): { purchasesReady: boolean; plans: StoreOfferPlan[] } {
  const plans = CONSULTORIA_PLANS.map((plan) => {
    const id = platform ? ids[plan.slug]?.[platform] : undefined;
    return {
      slug: plan.slug,
      name: plan.name,
      intro: plan.intro,
      features: plan.features.slice(0, 4),
      productId: isConfiguredProductId(id) ? id : null,
    };
  });
  return { purchasesReady: plans.length > 0 && plans.every((plan) => plan.productId !== null), plans };
}

export function planForProduct(
  platform: StorePlatform,
  productId: string,
  ids: Record<string, Record<StorePlatform, string>> = STORE_PRODUCT_IDS,
): string | null {
  if (!isConfiguredProductId(productId)) return null;
  for (const [slug, byStore] of Object.entries(ids)) if (byStore[platform] === productId) return slug;
  return null;
}

export type SubscriptionStatus = "active" | "inactive" | "expired";
export type SubscriptionSource = "admin" | "asaas" | "apple" | "google" | "team" | "none";

export interface SubscriptionFacts {
  level: PhoneAccessLevel;
  isAdmin: boolean;
  subscription: { current_period_end: string | null; plan_name: string | null } | null;
  asaas: { status: string; paid_until: string | null; plan_name: string | null }[];
  /** Purchases confirmed by a store. Empty until store validation is switched on. */
  store: { platform: StorePlatform; expires_at: string | null; plan_name: string | null }[];
}

const future = (value: string | null, now: Date) => value === null || new Date(value) > now;
const past = (value: string | null, now: Date) => value !== null && new Date(value) <= now;

/** What the Plano screen says. Access itself is decided by resolvePhoneAccess; this only explains it. */
export function describeSubscription(
  facts: SubscriptionFacts,
  now: Date = new Date(),
): { status: SubscriptionStatus; source: SubscriptionSource; planName: string | null; endsAt: string | null } {
  if (facts.isAdmin) return { status: "active", source: "admin", planName: null, endsAt: null };
  const planName = facts.subscription?.plan_name ?? null;
  if (facts.level !== "none") {
    const store = facts.store.find((row) => future(row.expires_at, now));
    if (store)
      return { status: "active", source: store.platform === "ios" ? "apple" : "google", planName: store.plan_name ?? planName, endsAt: store.expires_at };
    const asaas = facts.asaas.find((row) => row.status.toLowerCase() === "active" && future(row.paid_until, now));
    if (asaas) return { status: "active", source: "asaas", planName: asaas.plan_name ?? planName, endsAt: asaas.paid_until };
    // Access here comes from a release by the team, not from the subscription's period: a period that already ended
    // is not this access's end date, so it is never reported as one.
    const end = facts.subscription?.current_period_end ?? null;
    return { status: "active", source: "team", planName, endsAt: end !== null && !past(end, now) ? end : null };
  }
  const ended = [
    ...facts.store.map((row) => row.expires_at),
    ...facts.asaas.map((row) => row.paid_until),
    facts.subscription?.current_period_end ?? null,
  ].filter((value): value is string => past(value, now));
  if (ended.length === 0) return { status: "inactive", source: "none", planName: null, endsAt: null };
  return { status: "expired", source: "none", planName, endsAt: ended.sort().at(-1) ?? null };
}

export interface StoreValidationEnv {
  enabled: boolean;
  appleReady: boolean;
  googleReady: boolean;
}

/** Names of the server secrets store validation needs. None of them ever reaches the phone. */
export const STORE_VALIDATION_SECRETS = {
  switch: "IAP_VALIDATION_ENABLED",
  apple: ["APPLE_IAP_ISSUER_ID", "APPLE_IAP_KEY_ID", "APPLE_IAP_PRIVATE_KEY"],
  google: ["GOOGLE_PLAY_SERVICE_ACCOUNT_JSON"],
} as const;

export function readStoreValidationEnv(env: Record<string, string | undefined>): StoreValidationEnv {
  const has = (names: readonly string[]) => names.every((name) => Boolean(env[name]?.trim()));
  return {
    enabled: env[STORE_VALIDATION_SECRETS.switch] === "true",
    appleReady: has(STORE_VALIDATION_SECRETS.apple),
    googleReady: has(STORE_VALIDATION_SECRETS.google),
  };
}

/** What the store itself answered about a purchase. Only a server call to Apple or Google may produce one. */
export interface VerifiedPurchase {
  productId: string;
  /** The account the purchase was made for, as the store recorded it at purchase time. */
  ownerUserId: string | null;
  expiresAt: string | null;
  environment: "production" | "sandbox";
}

export type StoreValidationDecision =
  | { accepted: false; status: 400 | 409 | 503; reason: string }
  | { accepted: true; planSlug: string; expiresAt: string | null };

/** Accepts a purchase only when the store confirmed it, for this product and this account. Everything else is refused. */
export function decideStoreValidation(args: {
  env: StoreValidationEnv;
  platform: StorePlatform;
  productId: string;
  userId: string;
  verified: VerifiedPurchase | null;
  now?: Date;
  ids?: Record<string, Record<StorePlatform, string>>;
}): StoreValidationDecision {
  const planSlug = planForProduct(args.platform, args.productId, args.ids);
  if (!planSlug) return { accepted: false, status: 400, reason: "Produto não reconhecido" };
  const ready = args.platform === "ios" ? args.env.appleReady : args.env.googleReady;
  if (!args.env.enabled || !ready) return { accepted: false, status: 503, reason: "Compras pela loja ainda não habilitadas" };
  const verified = args.verified;
  if (!verified) return { accepted: false, status: 503, reason: "A loja não confirmou a compra" };
  if (verified.productId !== args.productId) return { accepted: false, status: 400, reason: "Compra de outro produto" };
  if (verified.environment !== "production") return { accepted: false, status: 400, reason: "Compra de teste não libera acesso" };
  if (!verified.ownerUserId || verified.ownerUserId !== args.userId)
    return { accepted: false, status: 409, reason: "Compra vinculada a outra conta" };
  if (past(verified.expiresAt, args.now ?? new Date())) return { accepted: false, status: 400, reason: "Assinatura vencida" };
  return { accepted: true, planSlug, expiresAt: verified.expiresAt };
}
