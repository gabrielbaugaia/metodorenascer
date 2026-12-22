// The one place where the phone talks to the App Store or Google Play purchase system.
// Nothing else in the app may start a purchase, and nothing here gives access: access comes only from the server.

export type StoreProduct = { productId: string; priceLabel: string };

export type PurchaseResult =
  | { kind: "bought"; productId: string; proof: string }
  | { kind: "cancelled" }
  | { kind: "pending" }
  | { kind: "failed" };

export type StoreAvailability = { kind: "ready" } | { kind: "unavailable"; reason: string };

export interface StoreAdapter {
  availability(): StoreAvailability;
  /** Names and localized prices, as the store shows them. */
  products(productIds: string[]): Promise<StoreProduct[]>;
  purchase(productId: string): Promise<PurchaseResult>;
  /** Purchases the store account already holds, each with the proof the server checks. */
  restore(): Promise<{ productId: string; proof: string }[]>;
}

export const STORE_NOT_CONNECTED = "A compra pela loja será ativada em uma próxima versão do app.";

/**
 * What the app uses until the native purchase module, the store accounts and the products exist.
 * It never reports a purchase, so no build can open access from it.
 */
export const unavailableStore: StoreAdapter = {
  availability: () => ({ kind: "unavailable", reason: STORE_NOT_CONNECTED }),
  products: async () => [],
  purchase: async () => ({ kind: "failed" }),
  restore: async () => [],
};

/** The store in use. Swap the return value for the native adapter once it exists; nothing else changes. */
export function getStore(): StoreAdapter {
  return unavailableStore;
}
