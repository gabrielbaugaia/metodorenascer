import type { PurchaseResult, StoreAdapter, StoreAvailability, StoreProduct } from "./adapter";

export type OfferPlan = { slug: string; name: string; intro: string; features: string[]; productId: string | null };

export type PlanCard = OfferPlan & {
  /** The store's own price text, or null while the store has not answered. */
  priceLabel: string | null;
  canBuy: boolean;
};

/** What each plan card may do. A plan can be bought only when the server, the store and the product all agree. */
export function planCards(plans: readonly OfferPlan[], purchasesReady: boolean, availability: StoreAvailability, products: readonly StoreProduct[]): PlanCard[] {
  return plans.map((plan) => {
    const product = plan.productId ? products.find((p) => p.productId === plan.productId) : undefined;
    return {
      ...plan,
      priceLabel: product?.priceLabel ?? null,
      canBuy: purchasesReady && availability.kind === "ready" && Boolean(product),
    };
  });
}

export type Validate = (proof: { productId: string; proof: string }) => Promise<boolean>;

export type BuyOutcome = "active" | "cancelled" | "pending" | "not-confirmed" | "failed" | "unavailable";

/** A purchase opens access only after the server confirmed it with the store. The store's own answer is never enough. */
export async function buy(store: StoreAdapter, productId: string, validate: Validate): Promise<BuyOutcome> {
  if (store.availability().kind !== "ready") return "unavailable";
  let result: PurchaseResult;
  try {
    result = await store.purchase(productId);
  } catch {
    return "failed";
  }
  if (result.kind !== "bought") return result.kind;
  if (result.productId !== productId) return "not-confirmed";
  try {
    return (await validate({ productId: result.productId, proof: result.proof })) ? "active" : "not-confirmed";
  } catch {
    return "not-confirmed";
  }
}

export type RestoreOutcome = "active" | "nothing" | "not-confirmed" | "unavailable";

export async function restore(store: StoreAdapter, validate: Validate): Promise<RestoreOutcome> {
  if (store.availability().kind !== "ready") return "unavailable";
  let owned: { productId: string; proof: string }[];
  try {
    owned = await store.restore();
  } catch {
    return "not-confirmed";
  }
  if (owned.length === 0) return "nothing";
  for (const proof of owned) {
    try {
      if (await validate(proof)) return "active";
    } catch {
      // The next one may still be confirmed.
    }
  }
  return "not-confirmed";
}

/** Where a subscription bought in a store is managed: the store's own subscriptions page. */
export function manageUrl(platform: string, packageName: string): string | null {
  if (platform === "ios") return "https://apps.apple.com/account/subscriptions";
  if (platform === "android") return `https://play.google.com/store/account/subscriptions?package=${encodeURIComponent(packageName)}`;
  return null;
}
