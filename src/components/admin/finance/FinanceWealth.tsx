import { useCallback, useEffect, useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AlertTriangle, ArrowDownToLine, ArrowUpFromLine, Landmark, Loader2, Pencil, Plus, Save, Target, Trash2, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { centsToInput, formatBRL, formatDateBR, monthLabel, parseCurrencyToCents, shiftMonth, todaySaoPaulo, type FinanceTransaction } from "@/lib/finance";
import {
  DEFAULT_EMERGENCY_TARGET_CENTS,
  WEALTH_CATEGORIES,
  bpsToInput,
  buildWealthChart,
  calculateWealthMonth,
  resolveWealthPlan,
  wealthCategoryLabel,
  wealthPlanValues,
  parsePercentageToBps,
  type WealthCategory,
  type WealthCategorySettings,
  type WealthMovement,
  type WealthMovementKind,
  type WealthPlan,
  type WealthPlanScope,
} from "@/lib/wealth";

interface Props {
  month: string;
  transactions: FinanceTransaction[];
  availableBalance: number;
  onChanged: () => Promise<void>;
}

type MovementDialogState = { open: boolean; category: WealthCategory; kind: WealthMovementKind; movement: WealthMovement | null };
type CategoryDialogState = { open: boolean; category: WealthCategory };

const inputClass = "flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";

function WealthMetric({ label, value, detail, danger = false }: { label: string; value: number; detail: string; danger?: boolean }) {
  return <div className="min-w-0 bg-card p-4 sm:p-5"><p className="metric-label">{label}</p><p className={`mt-2 break-words text-xl font-semibold tabular-nums sm:text-2xl ${danger ? "text-destructive" : "text-foreground"}`}>{formatBRL(value)}</p><p className="mt-2 text-xs leading-relaxed text-muted-foreground">{detail}</p></div>;
}

export function FinanceWealth({ month, transactions, availableBalance, onChanged }: Props) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [plans, setPlans] = useState<WealthPlan[]>([]);
  const [categorySettings, setCategorySettings] = useState<WealthCategorySettings[]>([]);
  const [movements, setMovements] = useState<WealthMovement[]>([]);
  const [paidExpenses, setPaidExpenses] = useState<FinanceTransaction[]>([]);
  const [referenceIncome, setReferenceIncome] = useState("18313,15");
  const [percentages, setPercentages] = useState<Record<WealthCategory, string>>({ fixed_costs: "50,00", emergency: "20,00", investments: "15,00", leisure: "10,00", travel: "5,00" });
  const [includeExtra, setIncludeExtra] = useState(false);
  const [scope, setScope] = useState<WealthPlanScope>("single");
  const [savingPlan, setSavingPlan] = useState(false);
  const [movementDialog, setMovementDialog] = useState<MovementDialogState>({ open: false, category: "emergency", kind: "deposit", movement: null });
  const [movementKind, setMovementKind] = useState<WealthMovementKind>("deposit");
  const [movementAmount, setMovementAmount] = useState("");
  const [movementDate, setMovementDate] = useState(todaySaoPaulo());
  const [movementNotes, setMovementNotes] = useState("");
  const [savingMovement, setSavingMovement] = useState(false);
  const [categoryDialog, setCategoryDialog] = useState<CategoryDialogState>({ open: false, category: "emergency" });
  const [openingBalance, setOpeningBalance] = useState("0,00");
  const [openingDate, setOpeningDate] = useState("");
  const [target, setTarget] = useState("");
  const [savingCategory, setSavingCategory] = useState(false);
  const [deleteMovement, setDeleteMovement] = useState<WealthMovement | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const [planRows, categoryRows, movementRows, expenseRows] = await Promise.all([
      supabase.from("finance_wealth_plans").select("*").order("effective_month"),
      supabase.from("finance_wealth_categories").select("*"),
      supabase.from("finance_wealth_movements").select("*").order("movement_date", { ascending: false }),
      supabase.from("finance_transactions").select("*").eq("kind", "expense").not("actual_cents", "is", null).not("actual_date", "is", null),
    ]);
    const error = planRows.error || categoryRows.error || movementRows.error || expenseRows.error;
    if (error) {
      console.error("Wealth load error", error);
      toast.error("Não foi possível carregar a Gestão Patrimonial.");
    } else {
      setPlans(planRows.data ?? []);
      setCategorySettings((categoryRows.data ?? []) as WealthCategorySettings[]);
      setMovements((movementRows.data ?? []) as WealthMovement[]);
      setPaidExpenses((expenseRows.data ?? []) as FinanceTransaction[]);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => { void load(); }, [load]);

  const plan = useMemo(() => resolveWealthPlan(plans, month), [plans, month]);
  useEffect(() => {
    setReferenceIncome(centsToInput(plan.reference_income_cents));
    setPercentages({ fixed_costs: bpsToInput(plan.fixed_costs_bps), emergency: bpsToInput(plan.emergency_bps), investments: bpsToInput(plan.investments_bps), leisure: bpsToInput(plan.leisure_bps), travel: bpsToInput(plan.travel_bps) });
    setIncludeExtra(plan.include_extra_income);
    setScope("single");
  }, [plan, month]);

  const calculationTransactions = useMemo(() => {
    const merged = new Map<string, FinanceTransaction>();
    [...transactions, ...paidExpenses].forEach((row) => merged.set(row.id, row));
    return [...merged.values()];
  }, [transactions, paidExpenses]);
  const calculation = useMemo(() => calculateWealthMonth({ transactions: calculationTransactions, movements, categorySettings, plan, month, availableBalance }), [calculationTransactions, movements, categorySettings, plan, month, availableBalance]);
  const chart = useMemo(() => buildWealthChart(movements, categorySettings, paidExpenses, month), [movements, categorySettings, paidExpenses, month]);
  const monthMovements = useMemo(() => movements.filter((movement) => movement.movement_date >= month && movement.movement_date < shiftMonth(month, 1)), [movements, month]);
  const monthExpenses = useMemo(() => paidExpenses.filter((expense) => expense.actual_date && expense.actual_date >= month && expense.actual_date < shiftMonth(month, 1)).sort((a, b) => (a.actual_date ?? "").localeCompare(b.actual_date ?? "")), [paidExpenses, month]);
  const totalBps = WEALTH_CATEGORIES.reduce((total, [category]) => total + (parsePercentageToBps(percentages[category]) ?? 0), 0);

  const savePlan = async () => {
    if (!user) return;
    const reference = parseCurrencyToCents(referenceIncome);
    const parsed = WEALTH_CATEGORIES.map(([category]) => parsePercentageToBps(percentages[category]));
    if (reference === null || reference < 0 || parsed.some((value) => value === null || value < 0) || parsed.reduce((total, value) => total! + (value ?? 0), 0) !== 10000) {
      toast.error("Informe a referência e percentuais válidos que somem exatamente 100%.");
      return;
    }
    setSavingPlan(true);
    const values = {
      reference_income_cents: reference,
      fixed_costs_bps: parsed[0] ?? 0,
      emergency_bps: parsed[1] ?? 0,
      investments_bps: parsed[2] ?? 0,
      leisure_bps: parsed[3] ?? 0,
      travel_bps: parsed[4] ?? 0,
      include_extra_income: includeExtra,
    };
    const { error } = await supabase.from("finance_wealth_plans").upsert({ owner_id: user.id, effective_month: month, ...values }, { onConflict: "owner_id,effective_month" });
    let reversionFailed = false;
    if (!error && scope === "single" && !plans.some((item) => item.effective_month > month)) {
      const reversion = await supabase.from("finance_wealth_plans").upsert({ owner_id: user.id, effective_month: shiftMonth(month, 1), ...wealthPlanValues(plan) }, { onConflict: "owner_id,effective_month" });
      reversionFailed = Boolean(reversion.error);
    }
    setSavingPlan(false);
    if (error) return toast.error("Não foi possível salvar a distribuição. Confira os percentuais.");
    if (reversionFailed) toast.error("A distribuição foi salva, mas não foi possível limitar a alteração a este mês.");
    else toast.success(scope === "single" ? "Distribuição aplicada somente a este mês." : "Distribuição aplicada deste mês em diante.");
    await load();
  return undefined;
};

  const openCategory = (category: WealthCategory) => {
    const settings = categorySettings.find((item) => item.category === category);
    setOpeningBalance(centsToInput(settings?.opening_balance_cents ?? 0));
    setOpeningDate(settings?.opening_balance_date ?? "");
    setTarget(centsToInput(settings?.target_cents ?? (category === "emergency" ? DEFAULT_EMERGENCY_TARGET_CENTS : null)));
    setCategoryDialog({ open: true, category });
  };

  const saveCategory = async () => {
    if (!user) return;
    const opening = parseCurrencyToCents(openingBalance);
    const targetCents = target.trim() ? parseCurrencyToCents(target) : null;
    if (opening === null || opening < 0 || (opening > 0 && !openingDate) || (target.trim() && (targetCents === null || targetCents < 0))) {
      toast.error("Confira saldo, data inicial e meta. Saldo inicial maior que zero exige uma data.");
      return;
    }
    setSavingCategory(true);
    const { error } = await supabase.from("finance_wealth_categories").upsert({ owner_id: user.id, category: categoryDialog.category, opening_balance_cents: opening, opening_balance_date: openingDate || null, target_cents: targetCents }, { onConflict: "owner_id,category" });
    setSavingCategory(false);
    if (error) return toast.error("Não foi possível salvar o saldo e a meta.");
    toast.success("Saldo e meta atualizados.");
    setCategoryDialog((current) => ({ ...current, open: false }));
    await load();
  return undefined;
};

  const openMovement = (category: WealthCategory, kind: WealthMovementKind, movement: WealthMovement | null = null) => {
    setMovementKind(movement?.kind ?? kind);
    setMovementAmount(centsToInput(movement?.amount_cents));
    setMovementDate(movement?.movement_date ?? todaySaoPaulo());
    setMovementNotes(movement?.notes ?? "");
    setMovementDialog({ open: true, category: movement?.category ?? category, kind, movement });
  };

  const saveMovement = async () => {
    if (!user) return;
    const amount = parseCurrencyToCents(movementAmount);
    if (amount === null || amount <= 0 || !movementDate) return toast.error("Informe um valor e uma data válidos.");
    const currentBalance = calculation.categories[movementDialog.category].balance;
    const previous = movementDialog.movement ? (movementDialog.movement.kind === "deposit" ? movementDialog.movement.amount_cents : -movementDialog.movement.amount_cents) : 0;
    const next = movementKind === "deposit" ? amount : -amount;
    if (currentBalance - previous + next < 0) return toast.error("A retirada não pode deixar a categoria com saldo negativo.");
    setSavingMovement(true);
    const { error: categoryError } = await supabase.from("finance_wealth_categories").upsert({ owner_id: user.id, category: movementDialog.category, opening_balance_cents: 0, opening_balance_date: null, target_cents: movementDialog.category === "emergency" ? DEFAULT_EMERGENCY_TARGET_CENTS : null }, { onConflict: "owner_id,category", ignoreDuplicates: true });
    if (categoryError) {
      setSavingMovement(false);
      return toast.error("Não foi possível preparar a categoria.");
    }
    const values = { category: movementDialog.category, kind: movementKind, amount_cents: amount, movement_date: movementDate, notes: movementNotes.trim() || null };
    const { error } = movementDialog.movement
      ? await supabase.from("finance_wealth_movements").update(values).eq("id", movementDialog.movement.id)
      : await supabase.from("finance_wealth_movements").insert({ ...values, owner_id: user.id });
    setSavingMovement(false);
    if (error) return toast.error(error.message.includes("saldo real") ? "A retirada excede o saldo real da categoria." : "Não foi possível salvar o movimento.");
    toast.success(movementKind === "deposit" ? "Aporte real registrado." : "Retirada registrada.");
    setMovementDialog((current) => ({ ...current, open: false, movement: null }));
    await load();
  return undefined;
};

  const confirmDeleteMovement = async () => {
    if (!deleteMovement) return;
    setDeleting(true);
    const { error } = await supabase.from("finance_wealth_movements").delete().eq("id", deleteMovement.id);
    setDeleting(false);
    if (error) return toast.error("Não foi possível excluir o movimento.");
    toast.success("Movimento excluído.");
    setDeleteMovement(null);
    await load();
  return undefined;
};

  const classifyExpense = async (id: string, category: string) => {
    const { error } = await supabase.from("finance_transactions").update({ wealth_category: category || null }).eq("id", id);
    if (error) return toast.error("Não foi possível classificar a despesa.");
    toast.success("Classificação atualizada sem duplicar a despesa.");
    await Promise.all([load(), onChanged()]);
  return undefined;
};

  if (loading) return <div className="flex justify-center py-24"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-7 pt-5">
      <section className="surface p-4 sm:p-6">
        <div className="flex items-start gap-3"><Landmark className="mt-1 h-6 w-6 shrink-0 text-primary" /><div><h2 className="section-title">Gestão Patrimonial</h2><p className="mt-1 text-sm leading-relaxed text-muted-foreground">Metas e reservas acompanham seus registros. Nenhuma transferência bancária ou aporte é criada automaticamente.</p></div></div>
      </section>

      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border lg:grid-cols-4">
        <WealthMetric label="Previsto" value={plan.reference_income_cents} detail="Receita de referência editável; não é dinheiro recebido." />
        <WealthMetric label="Recebido considerado" value={calculation.eligibleReceived} detail={`Recorrente ${formatBRL(calculation.regularReceived)} · extras ${formatBRL(calculation.extraReceived)}.`} />
        <WealthMetric label="Aporte real no mês" value={calculation.monthDeposits} detail={`Retiradas: ${formatBRL(calculation.monthWithdrawals)}.`} />
        <WealthMetric label="Disponível livre" value={calculation.freeCash} detail="Caixa real menos aportes líquidos; transferências não viram receita." danger={calculation.freeCash < 0} />
      </div>

      {calculation.alerts.length > 0 && <section className="rounded-xl border border-destructive/30 bg-destructive/5 p-4" role="alert"><div className="flex gap-3"><AlertTriangle className="h-5 w-5 shrink-0 text-destructive" /><div><h3 className="font-medium text-destructive">Pontos de atenção</h3><ul className="mt-2 space-y-1 text-sm text-muted-foreground">{calculation.alerts.map((alert) => <li key={alert}>{alert}</li>)}</ul></div></div></section>}

      <section className="surface space-y-5 p-4 sm:p-6">
        <div><h2 className="section-title">Distribuição automática editável</h2><p className="mt-1 text-sm text-muted-foreground">Metas pela referência e sugestão pelo que foi efetivamente recebido. Os restos são distribuídos sem perder centavos.</p></div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-2"><Label htmlFor="wealth-reference">Receita referência mensal</Label><Input id="wealth-reference" inputMode="decimal" value={referenceIncome} onChange={(event) => setReferenceIncome(event.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor="wealth-scope">Aplicar alteração</Label><select id="wealth-scope" className={inputClass} value={scope} onChange={(event) => setScope(event.target.value as WealthPlanScope)}><option value="single">Somente este mês</option><option value="future">Deste mês em diante</option></select></div>
          <div className="flex min-h-14 items-center justify-between gap-3 rounded-lg border border-border p-3"><div><Label htmlFor="wealth-extra">Incluir 13º e extras</Label><p className="text-xs text-muted-foreground">Somente na alocação sugerida.</p></div><Switch id="wealth-extra" checked={includeExtra} onCheckedChange={setIncludeExtra} /></div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {WEALTH_CATEGORIES.map(([category, label]) => <div className="space-y-2" key={category}><Label htmlFor={`wealth-${category}`}>{label} (%)</Label><Input id={`wealth-${category}`} inputMode="decimal" value={percentages[category]} onChange={(event) => setPercentages((current) => ({ ...current, [category]: event.target.value }))} /></div>)}
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><p className={`text-sm ${totalBps === 10000 ? "text-success" : "text-destructive"}`}>Total: {(totalBps / 100).toFixed(2).replace(".", ",")}%</p><Button onClick={savePlan} disabled={savingPlan || totalBps !== 10000}>{savingPlan ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}Salvar distribuição</Button></div>
      </section>

      <section className="surface overflow-hidden">
        <div className="border-b border-border p-4 sm:p-5"><h2 className="section-title">Metas e saldo real por categoria</h2><p className="mt-1 text-sm text-muted-foreground">Sugerido não é aporte. Despesas vinculadas consomem a categoria sem criar outro lançamento.</p></div>
        <div className="divide-y divide-border">
          {WEALTH_CATEGORIES.map(([category, label]) => {
            const state = calculation.categories[category];
            const progress = state.target && state.target > 0 ? Math.min(100, Math.max(0, state.balance / state.target * 100)) : 0;
            return <article key={category} className="p-4 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div><h3 className="font-semibold">{label}</h3><p className="mt-1 text-xs text-muted-foreground">{percentages[category]}% da distribuição</p></div><div className="flex flex-wrap gap-2"><Button size="sm" onClick={() => openMovement(category, "deposit")}><ArrowDownToLine className="mr-1.5 h-4 w-4" />Aportar</Button><Button size="sm" variant="outline" onClick={() => openMovement(category, "withdrawal")}><ArrowUpFromLine className="mr-1.5 h-4 w-4" />Retirar</Button><Button size="sm" variant="ghost" onClick={() => openCategory(category)}><Pencil className="mr-1.5 h-4 w-4" />Saldo/meta</Button></div></div>
              <div className="mt-5 grid grid-cols-2 gap-4 text-sm lg:grid-cols-5"><div><p className="metric-label">Meta referência</p><p className="mt-1 font-semibold tabular-nums">{formatBRL(state.referenceTarget)}</p></div><div><p className="metric-label">Alocado sugerido</p><p className="mt-1 font-semibold tabular-nums">{formatBRL(state.suggested)}</p></div><div><p className="metric-label">Aporte real</p><p className="mt-1 font-semibold tabular-nums text-success">{formatBRL(state.deposits)}</p></div><div><p className="metric-label">Despesas pagas</p><p className="mt-1 font-semibold tabular-nums">{formatBRL(state.spent)}</p></div><div><p className="metric-label">Saldo acumulado real</p><p className={`mt-1 font-semibold tabular-nums ${state.balance < 0 ? "text-destructive" : "text-success"}`}>{formatBRL(state.balance)}</p></div></div>
              <div className="mt-4"><div className="mb-2 flex items-center justify-between gap-3 text-xs text-muted-foreground"><span className="flex items-center gap-1"><Target className="h-3.5 w-3.5" />{state.target !== null ? `Meta acumulada ${formatBRL(state.target)}${category === "emergency" ? " (sugerida: 12 × R$ 8.850)" : ""}` : "Sem meta acumulada definida"}</span>{state.target !== null && <span>{Math.round(progress)}%</span>}</div>{state.target !== null && <Progress value={progress} aria-label={`Progresso da meta de ${label}`} />}</div>
            </article>;
          })}
        </div>
      </section>

      <section className="surface p-4 sm:p-6">
        <div className="mb-5 flex items-center gap-3"><TrendingUp className="h-5 w-5 text-primary" /><div><h2 className="section-title">Evolução mensal do saldo real</h2><p className="mt-1 text-sm text-muted-foreground">Saldo inicial, aportes, retiradas e despesas vinculadas, sem dobrar receitas ou gastos.</p></div></div>
        <div className="h-64 w-full" aria-label="Gráfico da evolução patrimonial"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chart} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}><CartesianGrid stroke="hsl(var(--border))" vertical={false} /><XAxis dataKey="label" stroke="hsl(var(--muted-foreground))" tickLine={false} axisLine={false} /><YAxis stroke="hsl(var(--muted-foreground))" tickLine={false} axisLine={false} width={54} tickFormatter={(value) => `${Math.round(value / 1000)}k`} /><Tooltip formatter={(value) => formatBRL(Math.round(Number(value) * 100))} contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "0.75rem", color: "hsl(var(--foreground))" }} /><Area type="monotone" dataKey="Total" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.12} strokeWidth={2} /></AreaChart></ResponsiveContainer></div>
        <p className="mt-3 text-sm text-muted-foreground">Saldo acumulado real no mês: <strong className="text-foreground">{formatBRL(calculation.totalRealBalance)}</strong></p>
      </section>

      <section className="surface overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-border p-4 sm:p-5"><div><h2 className="section-title">Aportes e retiradas de {monthLabel(month).toLowerCase()}</h2><p className="mt-1 text-sm text-muted-foreground">Histórico real editável; nenhum aporte sugerido entra aqui.</p></div><Button size="sm" onClick={() => openMovement("emergency", "deposit")}><Plus className="mr-1.5 h-4 w-4" />Novo aporte</Button></div>
        {monthMovements.length === 0 ? <p className="p-5 text-sm text-muted-foreground">Nenhum aporte ou retirada registrado neste mês.</p> : <div className="divide-y divide-border">{monthMovements.map((movement) => <div key={movement.id} className="flex min-w-0 items-center gap-3 p-4"><div className="min-w-0 flex-1"><p className="font-medium">{wealthCategoryLabel(movement.category)}</p><p className="mt-1 break-words text-xs text-muted-foreground">{formatDateBR(movement.movement_date)} · {movement.kind === "deposit" ? "Aporte" : "Retirada"}{movement.notes ? ` · ${movement.notes}` : ""}</p></div><p className={`shrink-0 text-sm font-semibold tabular-nums ${movement.kind === "deposit" ? "text-success" : "text-foreground"}`}>{movement.kind === "deposit" ? "+" : "−"}{formatBRL(movement.amount_cents)}</p><div className="flex shrink-0"><Button variant="ghost" size="icon" aria-label={`Editar movimento ${movement.id}`} onClick={() => openMovement(movement.category, movement.kind, movement)}><Pencil className="h-4 w-4" /></Button><Button variant="ghost" size="icon" aria-label={`Excluir movimento ${movement.id}`} onClick={() => setDeleteMovement(movement)}><Trash2 className="h-4 w-4" /></Button></div></div>)}</div>}
      </section>

      <section className="surface overflow-hidden">
        <div className="border-b border-border p-4 sm:p-5"><h2 className="section-title">Despesas pagas vinculadas</h2><p className="mt-1 text-sm text-muted-foreground">Classifique os lançamentos já existentes. O valor pago aparece na categoria sem criar duplicidade.</p></div>
        {monthExpenses.length === 0 ? <p className="p-5 text-sm text-muted-foreground">Nenhuma despesa paga com data efetiva neste mês.</p> : <div className="divide-y divide-border">{monthExpenses.map((expense) => <div key={expense.id} className="grid gap-3 p-4 sm:grid-cols-[1fr_auto_220px] sm:items-center"><div><p className="break-words text-sm font-medium">{expense.description}</p><p className="mt-1 text-xs text-muted-foreground">{formatDateBR(expense.actual_date)} · {expense.category}</p></div><p className="text-sm font-semibold tabular-nums">{formatBRL(expense.actual_cents ?? 0)}</p><select aria-label={`Classificação patrimonial de ${expense.description}`} className={inputClass} value={expense.wealth_category ?? ""} onChange={(event) => void classifyExpense(expense.id, event.target.value)}><option value="">Sem vínculo patrimonial</option><option value="fixed_costs">Custos fixos</option><option value="leisure">Lazer</option><option value="travel">Viagens</option></select></div>)}</div>}
      </section>

      <Dialog open={movementDialog.open} onOpenChange={(open) => setMovementDialog((current) => ({ ...current, open }))}>
        <DialogContent><DialogHeader><DialogTitle>{movementDialog.movement ? "Editar movimento" : movementKind === "deposit" ? "Registrar aporte real" : "Registrar retirada"}</DialogTitle><DialogDescription>{wealthCategoryLabel(movementDialog.category)} · saldo acumulado {formatBRL(calculation.categories[movementDialog.category].balance)}. Isso não executa transferência bancária.</DialogDescription></DialogHeader><div className="space-y-4"><div className="space-y-2"><Label htmlFor="wealth-movement-category">Categoria</Label><select id="wealth-movement-category" className={inputClass} value={movementDialog.category} disabled={Boolean(movementDialog.movement)} onChange={(event) => setMovementDialog((current) => ({ ...current, category: event.target.value as WealthCategory }))}>{WEALTH_CATEGORIES.map(([category, label]) => <option key={category} value={category}>{label}</option>)}</select></div><div className="space-y-2"><Label htmlFor="wealth-movement-kind">Tipo</Label><select id="wealth-movement-kind" className={inputClass} value={movementKind} onChange={(event) => setMovementKind(event.target.value as WealthMovementKind)}><option value="deposit">Aporte</option><option value="withdrawal">Retirada</option></select></div><div className="space-y-2"><Label htmlFor="wealth-movement-amount">Valor</Label><Input id="wealth-movement-amount" inputMode="decimal" value={movementAmount} onChange={(event) => setMovementAmount(event.target.value)} placeholder="0,00" /></div><div className="space-y-2"><Label htmlFor="wealth-movement-date">Data</Label><Input id="wealth-movement-date" type="date" value={movementDate} onChange={(event) => setMovementDate(event.target.value)} /></div><div className="space-y-2"><Label htmlFor="wealth-movement-notes">Notas</Label><Textarea id="wealth-movement-notes" rows={2} maxLength={300} value={movementNotes} onChange={(event) => setMovementNotes(event.target.value)} /></div></div><DialogFooter><Button variant="outline" onClick={() => setMovementDialog((current) => ({ ...current, open: false }))}>Cancelar</Button><Button onClick={saveMovement} disabled={savingMovement}>{savingMovement && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Salvar movimento</Button></DialogFooter></DialogContent>
      </Dialog>

      <Dialog open={categoryDialog.open} onOpenChange={(open) => setCategoryDialog((current) => ({ ...current, open }))}>
        <DialogContent><DialogHeader><DialogTitle>Saldo inicial e meta — {wealthCategoryLabel(categoryDialog.category)}</DialogTitle><DialogDescription>Informe somente valores reais. O saldo inicial não é contado como aporte do mês.</DialogDescription></DialogHeader><div className="space-y-4"><div className="space-y-2"><Label htmlFor="wealth-opening">Saldo inicial</Label><Input id="wealth-opening" inputMode="decimal" value={openingBalance} onChange={(event) => setOpeningBalance(event.target.value)} /></div><div className="space-y-2"><Label htmlFor="wealth-opening-date">Data do saldo inicial</Label><Input id="wealth-opening-date" type="date" value={openingDate} onChange={(event) => setOpeningDate(event.target.value)} /><p className="text-xs text-muted-foreground">Obrigatória quando o saldo inicial é maior que zero.</p></div><div className="space-y-2"><Label htmlFor="wealth-target">Meta acumulada (opcional)</Label><Input id="wealth-target" inputMode="decimal" value={target} onChange={(event) => setTarget(event.target.value)} /></div></div><DialogFooter><Button variant="outline" onClick={() => setCategoryDialog((current) => ({ ...current, open: false }))}>Cancelar</Button><Button onClick={saveCategory} disabled={savingCategory}>{savingCategory && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Salvar saldo e meta</Button></DialogFooter></DialogContent>
      </Dialog>

      <AlertDialog open={Boolean(deleteMovement)} onOpenChange={(open) => !open && setDeleteMovement(null)}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Excluir movimento?</AlertDialogTitle><AlertDialogDescription>O saldo real será recalculado sem este registro. Nenhum lançamento financeiro será apagado.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel disabled={deleting}>Cancelar</AlertDialogCancel><AlertDialogAction onClick={confirmDeleteMovement} disabled={deleting} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Excluir movimento</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
    </div>
  );
}
