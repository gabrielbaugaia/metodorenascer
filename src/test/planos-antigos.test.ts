// Planos antigos do Stripe: histórico somente leitura no Admin, e seus preços não aparecem em tela de aluno.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === "admin" || name === "mqo" ? [] : files(path);
    return /\.(ts|tsx)$/.test(name) ? [path] : [];
  });

describe("planos antigos", () => {
  it("a tela do Admin não tem chave, botão, edição nem aviso de alteração", () => {
    const source = readFileSync("src/pages/admin/AdminPlanosVenda.tsx", "utf8");
    for (const needle of ["Switch", "<Button", "onClick", "onCheckedChange", "Dialog", "useState", "toast", "supabase", "<Input"]) {
      expect(source, needle).not.toContain(needle);
    }
    expect(source).toContain("somente leitura");
    expect(source).toContain("Encerrado");
  });

  it("nenhuma tela de aluno ou página pública mostra os preços antigos", () => {
    const old = /49[,.]90|R\$\s?497|R\$\s?997|ELITE Fundador|Elite Fundador/;
    const hits = ["src/pages", "src/components", "src/routes"].flatMap(files).filter((file) => old.test(readFileSync(file, "utf8")));
    expect(hits).toEqual([]);
  });
});
