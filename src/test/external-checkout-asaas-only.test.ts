import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Compra externa: somente Asaas. Nenhuma tela pode abrir link de pagamento, checkout ou portal do Stripe.
const FORBIDDEN = ["buy.stripe.com", '"create-checkout"', '"customer-portal"', "STRIPE_PRICE_IDS", "LANDING_PRICE_IDS"];

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === "integrations" || name === "test" ? [] : sourceFiles(path);
    return /\.(ts|tsx)$/.test(name) ? [path] : [];
  });
}

describe("checkout externo", () => {
  it("não oferece nenhum caminho de compra pelo Stripe", () => {
    const hits = sourceFiles("src").flatMap((file) => {
      const text = readFileSync(file, "utf8");
      return FORBIDDEN.filter((needle) => text.includes(needle)).map((needle) => `${file}: ${needle}`);
    });
    expect(hits).toEqual([]);
  });
});
