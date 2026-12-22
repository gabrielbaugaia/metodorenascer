import type { StorePlatform, StoreValidationEnv, VerifiedPurchase } from "./store";

/**
 * Asks Apple (App Store Server API) or Google (Play Developer API) about a purchase.
 * Not connected yet: the store accounts, the products and the server keys do not exist. Until they do this answers
 * "not confirmed" for every proof, so no purchase can give access, and what the phone sends is never trusted by itself.
 */
export async function verifyStorePurchase(
  _platform: StorePlatform,
  _productId: string,
  _proof: string,
  _env: StoreValidationEnv,
): Promise<VerifiedPurchase | null> {
  return null;
}
