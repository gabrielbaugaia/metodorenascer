import { useCallback, useEffect, useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CalendarDays, ChevronLeft, ChevronRight, Loader2, PiggyBank, Plus, Save, WalletCards } from "lucide-react";
import { toast } from "sonner";
import { ClientLayout } from "@/components/layout/ClientLayout";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { FinanceTransactionDialog } from "@/components/admin/finance/FinanceTransactionDialog";
import { FinanceTransactionList } from "@/components/admin/finance/FinanceTransactionList";
import { FinanceSavings } from "@/components/admin/finance/FinanceSavings";
import { FinanceWealth } from "@/components/admin/finance/FinanceWealth";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import {
  addDaysISO,
  buildFinanceChart,
  calculateFinanceSummary,
  calculateSavingsSummary,
  centsToInput,
  currentMonthSaoPaulo,
  formatBRL,
  formatDateBR,
  monthLabel,
  parseCurrencyToCents,
  projectFinance,
  shiftMonth,
  todaySaoPaulo,
  type FinanceClient,
  type FinanceKind,
  type FinanceMonthSettings,
  type FinanceSavingsBox,
  type FinanceSavingsMovement,
  type FinanceTransaction,
} from "@/lib/finance";

interface ProfileOption { id: string; full_name: string | null }
type DialogState = { open: boolean; kind: FinanceKind; transaction: FinanceTransaction | null };

function Metric({ label, value, detail, tone = "default" }: { label: string; value: number; detail?: string; tone?: "default" | "success" | "danger" }) {
  return (
    <div className="min-w-0 bg-card p-4 sm:p-5">
      <p className="metric-label">{label}</p>
      <p className={`mt-2 whitespace-nowrap text-xl font-semibold tabular-nums sm:text-2xl ${tone === "danger" ? "text-destructive" : tone === "success" ? "text-success" : "text-foreground"}`}>{formatBRL(value)}</p>
      {detail && <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{detail}</p>}
    </div>
  );
}

export default function AdminFinanceiro() {
  const { user } = useAuth();
  const [month, setMonth] = useState(currentMonthSaoPaulo());
  const [activeTab, setActiveTab] = useState("resumo");
  const [today] = useState(todaySaoPaulo());
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState<FinanceTransaction[]>([]);
  const [chartRows, setChartRows] = useState<FinanceTransaction[]>([]);
  const [projectionRows, setProjectionRows] = useState<FinanceTransaction[]>([]);
  const [clients, setClients] = useState<FinanceClient[]>([]);
  const [profiles, setProfiles] = useState<ProfileOption[]>([]);
  const [settings, setSettings] = useState<FinanceMonthSettings | null>(null);
  const [savingsBoxes, setSavingsBoxes] = useState<FinanceSavingsBox[]>([]);
  const [savingsMovements, setSavingsMovements] = useState<FinanceSavingsMovement[]>([]);
  const [dialog, setDialog] = useState<DialogState>({ open: false, kind: "income", transaction: null });
  const [deleteTarget, setDeleteTarget] = useState<FinanceTransaction | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [openingExpected, setOpeningExpected] = useState("0,00");
  const [openingActual, setOpeningActual] = useState("0,00");
  const [savingsGoal, setSavingsGoal] = useState("");

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      await Promise.all([0, 1, 2, 3].map((offset) => supabase.rpc("finance_ensure_month", { p_month: shiftMonth(month, offset) })));
      const nextMonth = shiftMonth(month, 1);
      const chartStart = shiftMonth(month, -5);
      const projectionEnd = addDaysISO(today, 90);
      const [competence, cash, chart, projection, monthSettings, payerRows, profileRows, boxRows, movementRows] = await Promise.all([
        supabase.from("finance_transactions").select("*").eq("competence_month", month),
        supabase.from("finance_transactions").select("*").gte("actual_date", month).lt("actual_date", nextMonth),
        supabase.from("finance_transactions").select("*").gte("competence_month", chartStart).lt("competence_month", nextMonth),
        supabase.from("finance_transactions").select("*").gte("due_date", today).lte("due_date", projectionEnd),
        supabase.from("finance_month_settings").select("*").eq("month", month).maybeSingle(),
        supabase.from("finance_clients").select("*").order("name"),
        supabase.from("profiles").select("id,full_name").is("archived_at", null).order("full_name").limit(500),
        supabase.from("finance_savings_boxes").select("*").order("created_at"),
        supabase.from("finance_savings_movements").select("*").order("movement_date", { ascending: false }),
      ]);
      const error = competence.error || cash.error || chart.error || projection.error || monthSettings.error || payerRows.error || profileRows.error || boxRows.error || movementRows.error;
      if (error) throw error;
      const merged = new Map<string, FinanceTransaction>();
      [...(competence.data ?? []), ...(cash.data ?? [])].forEach((row) => merged.set(row.id, row as FinanceTransaction));
      setTransactions([...merged.values()]);
      setChartRows((chart.data ?? []) as FinanceTransaction[]);
      setProjectionRows((projection.data ?? []) as FinanceTransaction[]);
      setSettings((monthSettings.data as FinanceMonthSettings | null) ?? null);
      setClients((payerRows.data ?? []) as FinanceClient[]);
      setProfiles((profileRows.data ?? []) as ProfileOption[]);
      setSavingsBoxes((boxRows.data ?? []) as FinanceSavingsBox[]);
      setSavingsMovements((movementRows.data ?? []) as FinanceSavingsMovement[]);
    } catch (error) {
      console.error("Finance load error", error);
      toast.error("Não foi possível carregar o financeiro.");
    } finally {
      setLoading(false);
    }
  }, [user, month, today]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    setOpeningExpected(centsToInput(settings?.opening_expected_cents ?? 0));
    setOpeningActual(centsToInput(settings?.opening_actual_cents ?? 0));
    setSavingsGoal(centsToInput(settings?.savings_goal_cents));
  }, [settings, month]);

  const competenceRows = useMemo(() => transactions.filter((row) => row.competence_month === month), [transactions, month]);
  const incomes = competenceRows.filter((row) => row.kind === "income");
  const expenses = competenceRows.filter((row) => row.kind === "expense");
  const summary = useMemo(() => calculateFinanceSummary(transactions, month, settings, today), [transactions, month, settings, today]);
  const chart = useMemo(() => buildFinanceChart(chartRows, month), [chartRows, month]);
  const projections = [30, 60, 90].map((days) => projectFinance(projectionRows, today, days as 30 | 60 | 90, summary.openingActual));
  const savingsSummary = useMemo(() => calculateSavingsSummary(savingsMovements, month, savingsBoxes), [savingsMovements, month, savingsBoxes]);

  const openNew = (kind: FinanceKind) => setDialog({ open: true, kind, transaction: null });
  const toggleSettlement = async (transaction: FinanceTransaction) => {
    const settled = transaction.actual_cents !== null && transaction.actual_cents >= transaction.expected_cents;
    const { error } = await supabase.from("finance_transactions").update({
      actual_cents: settled ? null : transaction.expected_cents,
      actual_date: settled ? null : today,
    }).eq("id", transaction.id);
    if (error) return toast.error("Não foi possível atualizar a situação.");
    toast.success(settled ? "Confirmação desfeita." : transaction.kind === "income" ? "Recebimento confirmado." : "Pagamento confirmado.");
    await load();
  return undefined;
};
  const remove = async () => {
    if (!deleteTarget || !user) return;
    if (deleteTarget.series_id) {
      const { error: exclusionError } = await supabase.from("finance_series_exclusions").upsert({
        owner_id: user.id,
        series_id: deleteTarget.series_id,
        month: deleteTarget.competence_month,
      });
      if (exclusionError) return toast.error("Não foi possível preservar a exclusão da recorrência.");
    }
    const { error } = await supabase.from("finance_transactions").delete().eq("id", deleteTarget.id);
    if (error) return toast.error("Não foi possível excluir.");
    toast.success("Lançamento excluído.");
    setDeleteTarget(null);
    await load();
  return undefined;
};
  const saveSettings = async () => {
    if (!user) return;
    const expected = parseCurrencyToCents(openingExpected);
    const actual = parseCurrencyToCents(openingActual);
    const goal = savingsGoal.trim() ? parseCurrencyToCents(savingsGoal) : null;
    if (expected === null || actual === null || (savingsGoal.trim() && (goal === null || goal < 0))) {
      return toast.error("Confira os valores do planejamento.");
    }
    setSavingSettings(true);
    const { error } = await supabase.from("finance_month_settings").upsert({
      owner_id: user.id,
      month,
      opening_expected_cents: expected,
      opening_actual_cents: actual,
      savings_goal_cents: goal,
    });
    setSavingSettings(false);
    if (error) return toast.error("Não foi possível salvar o planejamento.");
    toast.success("Planejamento salvo.");
    await load();
  return undefined;
};

  const calendarCells = useMemo(() => {
    const [year, monthNumber] = month.split("-").map(Number);
    const firstWeekday = new Date(Date.UTC(year!, monthNumber! - 1, 1, 12)).getUTCDay();
    const days = new Date(Date.UTC(year!, monthNumber!, 0, 12)).getUTCDate();
    return [...Array.from({ length: firstWeekday }, () => null), ...Array.from({ length: days }, (_, index) => index + 1)];
  }, [month]);

  return (
    <ClientLayout>
      <div className="mx-auto max-w-6xl space-y-7">
        <PageHeader
          eyebrow="Gestão privada"
          title={<span className="flex items-center gap-3"><WalletCards className="h-8 w-8 shrink-0 text-primary" />BAÚ Finance</span>}
          subtitle="Recebimentos, despesas e planejamento mensal. Acesso exclusivo do administrador proprietário."
          actions={<div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row"><Button variant="outline" onClick={() => openNew("expense")}><Plus className="mr-2 h-4 w-4" />Nova despesa</Button><Button onClick={() => openNew("income")}><Plus className="mr-2 h-4 w-4" />Novo recebimento</Button></div>}
        />

        <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-card p-2">
          <Button variant="ghost" size="icon" className="h-11 w-11 shrink-0" aria-label="Mês anterior" onClick={() => setMonth(shiftMonth(month, -1))}><ChevronLeft className="h-5 w-5" /></Button>
          <div className="min-w-0 text-center"><p className="truncate text-sm font-semibold sm:text-base">{monthLabel(month)}</p><button className="text-xs text-primary underline-offset-4 hover:underline" onClick={() => setMonth(currentMonthSaoPaulo())}>Voltar ao mês atual</button></div>
          <Button variant="ghost" size="icon" className="h-11 w-11 shrink-0" aria-label="Próximo mês" onClick={() => setMonth(shiftMonth(month, 1))}><ChevronRight className="h-5 w-5" /></Button>
        </div>

        {loading ? <div className="flex justify-center py-24"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div> : (
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 lg:grid-cols-7">
              <TabsTrigger value="resumo">Resumo</TabsTrigger><TabsTrigger value="entradas">Entradas</TabsTrigger><TabsTrigger value="saidas">Saídas</TabsTrigger><TabsTrigger value="caixinhas">Caixinhas</TabsTrigger><TabsTrigger value="patrimonio">Gestão Patrimonial</TabsTrigger><TabsTrigger value="calendario">Calendário</TabsTrigger><TabsTrigger value="planejamento">Planejamento</TabsTrigger>
            </TabsList>

            <TabsContent value="resumo" className="space-y-7 pt-5">
              <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border/80 bg-border shadow-xs xl:grid-cols-3">
                <Metric label="Receita prevista" value={summary.incomeExpected} detail={`Faltante: ${formatBRL(summary.incomeOutstanding)} · atraso: ${formatBRL(summary.incomeOverdue)}`} />
                <Metric label="Receita realizada" value={summary.incomeReceived} detail="Confirmações pela data efetiva neste mês." tone="success" />
                <Metric label="Despesas previstas" value={summary.expenseExpected} detail={`Faltante: ${formatBRL(summary.expenseOutstanding)} · atraso: ${formatBRL(summary.expenseOverdue)}`} />
                <Metric label="Despesas pagas" value={summary.expensePaid} detail="Pagamentos pela data efetiva neste mês." />
                <Metric label="Saldo previsto" value={summary.forecastBalance} detail="Saldo inicial previsto + entradas − saídas." />
                <Metric label="Saldo disponível" value={summary.availableBalance} detail="Saldo inicial real + recebido − pago." tone={summary.availableBalance < 0 ? "danger" : "default"} />
              </div>
              <button type="button" onClick={() => setActiveTab("caixinhas")} className="surface flex w-full flex-col gap-4 p-4 text-left transition-colors hover:border-primary/40 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <div className="flex min-w-0 items-center gap-3"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10"><PiggyBank className="h-5 w-5 text-primary" /></span><div><p className="metric-label">Total nas caixinhas</p><p className="mt-1 break-words text-2xl font-semibold tabular-nums text-success">{formatBRL(savingsSummary.totalSaved)}</p></div></div>
                <div className="sm:text-right"><p className="text-sm font-medium">{savingsSummary.monthNet >= 0 ? "+" : "−"}{formatBRL(Math.abs(savingsSummary.monthNet))} neste mês</p><p className="mt-1 text-xs text-primary">Abrir caixinhas e evolução</p></div>
              </button>
              <div className="surface p-4 sm:p-6">
                <div className="mb-5"><h2 className="section-title">Receita x despesa</h2><p className="mt-1 text-sm text-muted-foreground">Valores previstas por competência, nos últimos seis meses.</p></div>
                <div className="h-64 w-full" aria-label="Gráfico de receitas e despesas">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chart} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
                      <CartesianGrid stroke="hsl(var(--border))" vertical={false} />
                      <XAxis dataKey="label" stroke="hsl(var(--muted-foreground))" tickLine={false} axisLine={false} />
                      <YAxis stroke="hsl(var(--muted-foreground))" tickLine={false} axisLine={false} width={54} tickFormatter={(value) => `${Math.round(value / 1000)}k`} />
                      <Tooltip formatter={(value) => formatBRL(Math.round(Number(value) * 100))} contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "0.75rem", color: "hsl(var(--foreground))" }} />
                      <Bar dataKey="Receitas" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="Despesas" fill="hsl(var(--muted-foreground))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <p className="rounded-xl border border-primary/25 bg-primary/5 p-4 text-sm leading-relaxed text-muted-foreground"><strong className="text-foreground">Previsto não é disponível.</strong> O saldo disponível considera somente valores efetivamente recebidos ou pagos.</p>
            </TabsContent>

            <TabsContent value="entradas"><FinanceTransactionList kind="income" transactions={incomes} clients={clients} today={today} onNew={() => openNew("income")} onEdit={(transaction) => setDialog({ open: true, kind: "income", transaction })} onDelete={setDeleteTarget} onToggle={toggleSettlement} /></TabsContent>
            <TabsContent value="saidas"><FinanceTransactionList kind="expense" transactions={expenses} clients={clients} today={today} onNew={() => openNew("expense")} onEdit={(transaction) => setDialog({ open: true, kind: "expense", transaction })} onDelete={setDeleteTarget} onToggle={toggleSettlement} /></TabsContent>
            <TabsContent value="caixinhas"><FinanceSavings boxes={savingsBoxes} movements={savingsMovements} month={month} onChanged={load} /></TabsContent>
            <TabsContent value="patrimonio"><FinanceWealth month={month} transactions={transactions} availableBalance={summary.availableBalance} onChanged={load} /></TabsContent>

            <TabsContent value="calendario" className="space-y-6 pt-5">
              <div className="surface overflow-hidden p-3 sm:p-5">
                <div className="mb-4 flex items-center gap-2"><CalendarDays className="h-5 w-5 text-primary" /><h2 className="section-title">Vencimentos de {monthLabel(month)}</h2></div>
                <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground">{["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((day) => <div key={day} className="py-2">{day}</div>)}</div>
                <div className="grid grid-cols-7 gap-1">
                  {calendarCells.map((day, index) => {
                    const date = day ? `${month.slice(0, 7)}-${String(day).padStart(2, "0")}` : "";
                    const items = day ? competenceRows.filter((row) => row.due_date === date) : [];
                    return <div key={`${day}-${index}`} className="min-h-16 rounded-md border border-border/60 bg-background/40 p-1 sm:min-h-24 sm:p-2">{day && <><span className="text-xs font-medium">{day}</span><div className="mt-1 space-y-1">{items.slice(0, 3).map((item) => <div key={item.id} title={`${item.description}: ${formatBRL(item.expected_cents)}`} className={item.kind === "income" ? "h-1.5 rounded-full bg-primary" : "h-1.5 rounded-full bg-muted-foreground"} />)}</div>{items.length > 0 && <p className="mt-1 hidden text-[10px] text-muted-foreground sm:block">{items.length} lanç.</p>}</>}</div>;
                  })}
                </div>
              </div>
              <div className="surface divide-y divide-border">
                {[...competenceRows].sort((a, b) => a.due_date.localeCompare(b.due_date)).map((row) => <div key={row.id} className="flex items-center justify-between gap-3 p-4 text-sm"><div className="min-w-0"><p className="break-words font-medium">{row.description}</p><p className="text-xs text-muted-foreground">{formatDateBR(row.due_date)} · {row.kind === "income" ? "Entrada" : "Saída"}</p></div><span className="shrink-0 font-semibold tabular-nums">{formatBRL(row.expected_cents)}</span></div>)}
              </div>
            </TabsContent>

            <TabsContent value="planejamento" className="space-y-6 pt-5">
              <div className="grid gap-6 lg:grid-cols-2">
                <section className="surface space-y-4 p-5">
                  <div><h2 className="section-title">Saldo inicial e meta</h2><p className="mt-1 text-sm text-muted-foreground">Controles reais, editáveis separadamente para este mês.</p></div>
                  <div className="space-y-2"><Label htmlFor="opening-expected">Saldo inicial previsto</Label><Input id="opening-expected" inputMode="decimal" value={openingExpected} onChange={(event) => setOpeningExpected(event.target.value)} /></div>
                  <div className="space-y-2"><Label htmlFor="opening-actual">Saldo inicial real</Label><Input id="opening-actual" inputMode="decimal" value={openingActual} onChange={(event) => setOpeningActual(event.target.value)} /></div>
                  <div className="space-y-2"><Label htmlFor="savings-goal">Meta de economia mensal (opcional)</Label><Input id="savings-goal" inputMode="decimal" value={savingsGoal} onChange={(event) => setSavingsGoal(event.target.value)} placeholder="0,00" /></div>
                  <Button onClick={saveSettings} disabled={savingSettings}>{savingSettings ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}Salvar planejamento</Button>
                </section>
                <section className="surface space-y-4 p-5">
                  <h2 className="section-title">Potencial de economia</h2>
                  <p className="metric-value">{formatBRL(summary.savingsPotential)}</p>
                  <p className="text-sm leading-relaxed text-muted-foreground">Receitas recorrentes previstas ({formatBRL(summary.recurringIncome)}) menos despesas recorrentes previstas ({formatBRL(summary.recurringExpenses)}). O 13º e outras entradas avulsas ficam de fora.</p>
                  {settings?.savings_goal_cents != null && <p className="border-t border-border pt-4 text-sm">Meta: <strong>{formatBRL(settings.savings_goal_cents)}</strong> · {summary.savingsPotential >= settings.savings_goal_cents ? "potencial cobre a meta" : `faltam ${formatBRL(settings.savings_goal_cents - summary.savingsPotential)} no potencial`}</p>}
                  <p className="text-xs text-muted-foreground">É uma estimativa de competência, não saldo em conta nem garantia de economia.</p>
                </section>
              </div>
              <section className="surface p-5">
                <h2 className="section-title">Projeção de vencimentos</h2><p className="mt-1 text-sm text-muted-foreground">Parte do saldo inicial real e soma apenas valores ainda em aberto.</p>
                <div className="mt-5 grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-3">
                  {projections.map((projection) => <div key={projection.days} className="bg-card p-5"><p className="metric-label">Próximos {projection.days} dias</p><p className="mt-3 text-sm text-success">+ {formatBRL(projection.income)}</p><p className="mt-1 text-sm text-muted-foreground">− {formatBRL(projection.expenses)}</p><p className="mt-4 text-xl font-semibold tabular-nums">{formatBRL(projection.balance)}</p><p className="mt-1 text-xs text-muted-foreground">saldo projetado</p></div>)}
                </div>
              </section>
            </TabsContent>
          </Tabs>
        )}
      </div>

      <FinanceTransactionDialog open={dialog.open} onOpenChange={(open) => setDialog((current) => ({ ...current, open }))} kind={dialog.kind} month={month} transaction={dialog.transaction} clients={clients} profiles={profiles} onSaved={load} />
      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Excluir lançamento?</AlertDialogTitle><AlertDialogDescription>“{deleteTarget?.description}” será removido somente deste mês. A recorrência e os demais meses serão preservados.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={remove} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Excluir</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
      </AlertDialog>
    </ClientLayout>
  );
}
