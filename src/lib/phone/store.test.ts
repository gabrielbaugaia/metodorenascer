import { describe, expect, it } from "vitest";

import {
  decideStoreValidation,
  describeSubscription,
  isConfiguredProductId,
  planForProduct,
  readStoreValidationEnv,
  STORE_PRODUCT_IDS,
  STORE_PRODUCT_PENDING,
  storeOffer,
  type StoreValidationEnv,
  type VerifiedPurchase,
} from "./store";
import { verifyStorePurchase } from "./store.server";

const NOW = new Date("2026-12-22T12:00:00Z");
const IDS = { start: { ios: "br.com.gabrielbau.app.start", android: "start_mensal" } };
const READY: StoreValidationEnv = { enabled: true, appleReady: true, googleReady: true };
const bought: VerifiedPurchase = { productId: "br.com.gabrielbau.app.start", ownerUserId: "aluno-a", expiresAt: "2027-01-22T12:00:00Z", environment: "production" };
const decide = (over: Partial<Parameters<typeof decideStoreValidation>[0]> = {}) =>
  decideStoreValidation({ env: READY, platform: "ios", productId: "br.com.gabrielbau.app.start", userId: "aluno-a", verified: bought, now: NOW, ids: IDS, ...over });

describe("produtos das lojas", () => {
  it("os três planos seguem pendentes de confirmação nos consoles e não são vendidos", () => {
    expect(Object.keys(STORE_PRODUCT_IDS)).toEqual(["start", "mensal", "premium"]);
    for (const byStore of Object.values(STORE_PRODUCT_IDS)) {
      expect(isConfiguredProductId(byStore.ios)).toBe(false);
      expect(isConfiguredProductId(byStore.android)).toBe(false);
    }
    const offer = storeOffer("ios");
    expect(offer.purchasesReady).toBe(false);
    expect(offer.plans.map((plan) => plan.name)).toEqual(["Start", "Evolution", "Premium"]);
    expect(offer.plans.every((plan) => plan.productId === null)).toBe(true);
  });

  it("a oferta não leva preço: quem mostra o preço é a loja", () => {
    expect(JSON.stringify(storeOffer("android"))).not.toMatch(/R\$|197|297|697/);
  });

  it("o marcador pendente nunca corresponde a um plano", () => {
    expect(planForProduct("ios", STORE_PRODUCT_PENDING)).toBeNull();
    expect(planForProduct("ios", "br.com.gabrielbau.app.start", IDS)).toBe("start");
    expect(planForProduct("android", "br.com.gabrielbau.app.start", IDS)).toBeNull();
  });
});

describe("validação da compra no servidor", () => {
  it("sem a chave de ativação e os segredos, nada é aceito", () => {
    expect(readStoreValidationEnv({})).toEqual({ enabled: false, appleReady: false, googleReady: false });
    expect(readStoreValidationEnv({ IAP_VALIDATION_ENABLED: "true", APPLE_IAP_ISSUER_ID: "a", APPLE_IAP_KEY_ID: "b" }).appleReady).toBe(false);
    expect(decide({ env: { enabled: false, appleReady: true, googleReady: true } })).toMatchObject({ accepted: false, status: 503 });
    expect(decide({ env: { enabled: true, appleReady: false, googleReady: true } })).toMatchObject({ accepted: false, status: 503 });
  });

  it("o que o celular envia não basta: sem confirmação da loja, recusa", () => {
    expect(decide({ verified: null })).toMatchObject({ accepted: false, status: 503 });
  });

  it("a verificação com as lojas ainda não está ligada e nunca confirma", async () => {
    await expect(verifyStorePurchase("ios", "br.com.gabrielbau.app.start", "qualquer-comprovante", READY)).resolves.toBeNull();
  });

  it("recusa compra de outra conta, de outro produto, de teste ou vencida", () => {
    expect(decide({ userId: "aluno-b" })).toMatchObject({ accepted: false, status: 409 });
    expect(decide({ verified: { ...bought, ownerUserId: null } })).toMatchObject({ accepted: false, status: 409 });
    expect(decide({ verified: { ...bought, productId: "outro.produto" } })).toMatchObject({ accepted: false, status: 400 });
    expect(decide({ verified: { ...bought, environment: "sandbox" } })).toMatchObject({ accepted: false, status: 400 });
    expect(decide({ verified: { ...bought, expiresAt: "2026-12-01T00:00:00Z" } })).toMatchObject({ accepted: false, status: 400 });
    expect(decide({ productId: STORE_PRODUCT_PENDING })).toMatchObject({ accepted: false, status: 400 });
  });

  it("aceita apenas a compra confirmada pela loja, deste produto e desta conta", () => {
    expect(decide()).toEqual({ accepted: true, planSlug: "start", expiresAt: "2027-01-22T12:00:00Z" });
  });
});

describe("estado da assinatura", () => {
  const none = { level: "none" as const, isAdmin: false, subscription: null, asaas: [], store: [] };

  it("sem nenhum registro é inativo", () => {
    expect(describeSubscription(none, NOW)).toEqual({ status: "inactive", source: "none", planName: null, endsAt: null });
  });

  it("período pago que já terminou é vencido", () => {
    const result = describeSubscription({ ...none, asaas: [{ status: "canceled", paid_until: "2026-12-01T00:00:00Z", plan_name: "Start" }] }, NOW);
    expect(result).toMatchObject({ status: "expired", endsAt: "2026-12-01T00:00:00Z" });
  });

  it("compra pelo site (Asaas) aparece como ativa com a origem certa", () => {
    const result = describeSubscription(
      { level: "full", isAdmin: false, subscription: { current_period_end: null, plan_name: "Start" }, asaas: [{ status: "ACTIVE", paid_until: "2027-01-10T00:00:00Z", plan_name: "Start" }], store: [] },
      NOW,
    );
    expect(result).toEqual({ status: "active", source: "asaas", planName: "Start", endsAt: "2027-01-10T00:00:00Z" });
  });

  it("compra confirmada pela loja aparece com a loja como origem", () => {
    const result = describeSubscription(
      { level: "full", isAdmin: false, subscription: null, asaas: [], store: [{ platform: "ios", expires_at: "2027-01-22T00:00:00Z", plan_name: "Evolution" }] },
      NOW,
    );
    expect(result).toMatchObject({ status: "active", source: "apple", planName: "Evolution" });
  });

  it("acesso liberado pela equipe ou por convite não é atribuído a uma compra", () => {
    const result = describeSubscription({ level: "trial", isAdmin: false, subscription: { current_period_end: "2027-01-05T00:00:00Z", plan_name: null }, asaas: [], store: [] }, NOW);
    expect(result).toMatchObject({ status: "active", source: "team", endsAt: "2027-01-05T00:00:00Z" });
  });

  it("acesso liberado pela equipe não herda a data de um período antigo já vencido", () => {
    // Visto em 22/12/2026: a tela dizia "ativo até 16/12" porque a data vinha de um período encerrado.
    const result = describeSubscription(
      { level: "full", isAdmin: false, subscription: { current_period_end: "2026-12-16T00:14:55.921Z", plan_name: "GRATUITO" }, asaas: [], store: [] },
      NOW,
    );
    expect(result).toEqual({ status: "active", source: "team", planName: "GRATUITO", endsAt: null });
  });

  it("um registro de loja nunca dá acesso por si só: quem decide é a regra de acesso", () => {
    const result = describeSubscription({ ...none, store: [{ platform: "android", expires_at: "2027-01-22T00:00:00Z", plan_name: "Start" }] }, NOW);
    expect(result.status).toBe("inactive");
  });
});
