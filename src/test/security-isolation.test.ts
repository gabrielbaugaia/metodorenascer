// Aluno A x aluno B sobre as regras de acesso lidas do banco (docs/seguranca/politicas-snapshot.json).
// É um modelo das regras gravadas, não um teste ao vivo com duas contas: o banco é o de produção e não recebe contas de teste.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

type Policy = { name: string; cmd: string; roles: string; using: string | null; check: string | null };
type Snapshot = {
  tables: { table: string; rls: boolean; policies: Policy[] }[];
  buckets: { id: string; public: boolean; limit: number | null }[];
  storage: Policy[];
  triggers: { table: string; name: string }[];
};

const snapshot = JSON.parse(readFileSync(join(process.cwd(), "docs/seguranca/politicas-snapshot.json"), "utf8")) as Snapshot;
const flat = (value: string | null) => (value ?? "").replace(/\s+/g, " ").trim();

type Kind = "owner" | "admin" | "owner-or-admin" | "open" | "unknown";
function kind(expression: string): Kind {
  const text = flat(expression);
  if (text === "true") return "open";
  const admin = text.includes("has_role(") || text.includes("user_roles.role = 'admin'");
  const owner =
    /auth\.uid\(\)( AS uid\))? = (\w+\.)?(user_id|id)\b/.test(text) ||
    /\b(user_id|id) = (\( SELECT )?auth\.uid\(\)/.test(text) ||
    /\(storage\.foldername\((objects\.)?name\)\)\[1\] = \(auth\.uid\(\)\)::text/.test(text) ||
    /\(auth\.uid\(\)\)::text = \(storage\.foldername\((objects\.)?name\)\)\[1\]/.test(text);
  if (owner && admin) return "owner-or-admin";
  return owner ? "owner" : admin ? "admin" : "unknown";
}

/** May this caller pass the policy for a row owned by `rowOwner`? Extra conditions in the policy only narrow it further. */
function passes(policy: Policy, caller: { id: string; admin: boolean; role: "authenticated" | "anon" }, rowOwner: string): boolean {
  if (policy.roles === "{service_role}") return false;
  if (policy.roles === "{authenticated}" && caller.role !== "authenticated") return false;
  if (caller.role === "anon") return [policy.using, policy.check].filter(Boolean).some((e) => kind(e ?? "") === "open");
  return [policy.using, policy.check]
    .filter((e): e is string => Boolean(e))
    .every((expression) => {
      const k = kind(expression);
      if (k === "open") return true;
      if (k === "admin") return caller.admin;
      if (k === "owner") return caller.id === rowOwner;
      if (k === "owner-or-admin") return caller.admin || caller.id === rowOwner;
      return true; // unknown: counted as allowed, so an unreadable rule fails the tests below
    });
}

const A = { id: "aluno-a", admin: false, role: "authenticated" as const };
const B = { id: "aluno-b", admin: false, role: "authenticated" as const };
const ANON = { id: "", admin: false, role: "anon" as const };
const table = (name: string) => {
  const found = snapshot.tables.find((t) => t.table === name);
  if (!found) throw new Error(`tabela ausente do snapshot: ${name}`);
  return found;
};
const canDo = (name: string, cmd: string, caller: typeof A | typeof ANON, owner: string) =>
  table(name).policies.some((p) => (p.cmd === cmd || p.cmd === "ALL") && passes(p, caller, owner));

const STUDENT_TABLES = [
  "protocolos", "workout_completions", "workout_set_logs", "active_workout_sessions", "cardio_sessions", "checkins", "photos",
  "physical_assessments", "physical_assessment_photos", "movement_assessments", "movement_assessment_media", "subscriptions",
  "entitlements", "health_daily", "food_logs", "saved_recipes", "profiles", "trial_usage", "user_streaks",
  "asaas_subscriptions", "asaas_payment_orders", "asaas_customers",
];
const ADMIN_ONLY = ["client_documents", "account_deletion_requests"];
const PRIVATE_BUCKETS = ["body-photos", "assessment-photos", "client-documents", "ecg-records", "fitness-screenshots", "movement-media", "sis-media"];

describe("isolamento entre alunos nas regras do banco", () => {
  it("todas as tabelas críticas têm controle por linha ligado e nenhuma regra ilegível", () => {
    for (const name of [...STUDENT_TABLES, ...ADMIN_ONLY]) {
      const t = table(name);
      expect(t.rls, name).toBe(true);
      for (const p of t.policies) for (const e of [p.using, p.check]) if (e) expect(kind(e), `${name}: ${p.name}`).not.toBe("unknown");
    }
  });

  it.each(STUDENT_TABLES)("%s: o aluno B não lê, altera nem apaga linhas do aluno A; visitante sem conta não lê", (name) => {
    for (const cmd of ["SELECT", "UPDATE", "DELETE"]) expect(canDo(name, cmd, B, A.id), `${name} ${cmd}`).toBe(false);
    expect(canDo(name, "INSERT", B, A.id), `${name} INSERT em nome de A`).toBe(false);
    expect(canDo(name, "SELECT", ANON, A.id)).toBe(false);
    expect(canDo(name, "SELECT", A, A.id), `${name}: o dono lê o que é seu`).toBe(true);
  });

  it.each(ADMIN_ONLY)("%s: nenhum aluno lê, nem o próprio dono", (name) => {
    for (const cmd of ["SELECT", "INSERT", "UPDATE", "DELETE"]) {
      expect(canDo(name, cmd, A, A.id)).toBe(false);
      expect(canDo(name, cmd, B, A.id)).toBe(false);
    }
  });

  it("regra aberta só existe para o serviço interno, nunca para aluno ou visitante", () => {
    for (const t of snapshot.tables)
      for (const p of t.policies)
        if ([p.using, p.check].some((e) => e && kind(e) === "open")) expect(p.roles, `${t.table}: ${p.name}`).toBe("{service_role}");
  });

  it("o aluno não grava a própria assinatura nem o próprio protocolo; no contador de teste só o UPDATE limitado pelo gatilho", () => {
    // Fechado no banco em 22/12/2026: ver docs/seguranca/migracao-pendente-acessos.md.
    const writable = STUDENT_TABLES.filter((name) => ["subscriptions", "entitlements", "protocolos", "trial_usage", "asaas_subscriptions", "asaas_payment_orders"].includes(name)).filter(
      (name) => canDo(name, "INSERT", A, A.id) || canDo(name, "UPDATE", A, A.id),
    );
    expect(writable).toEqual(["trial_usage"]);
    expect(canDo("trial_usage", "INSERT", A, A.id)).toBe(false);
    expect(snapshot.triggers).toContainEqual({ table: "trial_usage", name: "trial_usage_guard" });
  });

  it("o cadastro por /convite não concede acesso pelo navegador", () => {
    const page = readFileSync(join(process.cwd(), "src/pages/Convite.tsx"), "utf8");
    expect(page).not.toMatch(/from\(["']subscriptions["']\)/);
    expect(page).not.toMatch(/30 dias|gratuit|grátis|cortesia/i);
  });
});

describe("arquivos privados", () => {
  it("os buckets com dados de aluno são privados", () => {
    for (const id of PRIVATE_BUCKETS) expect(snapshot.buckets.find((b) => b.id === id)?.public, id).toBe(false);
  });

  it("nenhuma regra de arquivo privado deixa o aluno B ou um visitante chegar à pasta do aluno A", () => {
    for (const p of snapshot.storage) {
      for (const e of [p.using, p.check]) if (e) expect(kind(e), p.name).not.toBe("unknown");
      expect(passes(p, B, A.id), p.name).toBe(false);
      expect(passes(p, ANON, A.id), p.name).toBe(false);
    }
  });
});

describe("rotas do app de celular", () => {
  const dir = join(process.cwd(), "src/routes/api/public");
  const routes = readdirSync(dir).filter((f) => f.endsWith(".ts")).map((f) => ({ f, text: readFileSync(join(dir, f), "utf8") }));

  it("só a exclusão de conta e a contagem de receitas do teste usam a chave de serviço", () => {
    const privileged = routes.filter((r) => /client\.server|supabaseAdmin|account\.server/.test(r.text)).map((r) => r.f).sort();
    expect(privileged).toEqual(["account.ts", "recipes.ts"]);
  });

  it("links assinados de fotos e documentos expiram em até 30 minutos", () => {
    const lifetimes = routes.flatMap((r) => [...r.text.matchAll(/createSignedUrls?\([^,]+,\s*([0-9* ]+)\)/g)].map((m) => Function(`return ${m[1]}`)() as number));
    expect(lifetimes.length).toBeGreaterThan(0);
    for (const seconds of lifetimes) expect(seconds).toBeLessThanOrEqual(1800);
  });

  it("nenhuma rota devolve endereço público de arquivo de aluno", () => {
    for (const r of routes) expect(r.text, r.f).not.toMatch(/getPublicUrl/);
  });

  it("toda operação exige conta, exceto os links públicos do site", () => {
    const open = routes.filter((r) => /public:\s*true/.test(r.text)).map((r) => r.f).sort();
    expect(open).toEqual(["links.ts"]);
  });
});
