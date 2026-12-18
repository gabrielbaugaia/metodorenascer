import { useEffect, useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowDownToLine, ArrowUpFromLine, Loader2, Pencil, PiggyBank, Plus, Target, Trash2, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import {
  buildSavingsChart,
  calculateSavingsSummary,
  centsToInput,
  formatBRL,
  formatDateBR,
  getSavingsBoxBalance,
  monthLabel,
  parseCurrencyToCents,
  savingsMovementCents,
  todaySaoPaulo,
  type FinanceSavingsBox,
  type FinanceSavingsMovement,
  type FinanceSavingsMovementKind,
} from "@/lib/finance";

interface Props {
  boxes: FinanceSavingsBox[];
  movements: FinanceSavingsMovement[];
  month: string;
  onChanged: () => Promise<void>;
}

type BoxDialogState = { open: boolean; box: FinanceSavingsBox | null };
type MovementDialogState = { open: boolean; box: FinanceSavingsBox | null; movement: FinanceSavingsMovement | null; kind: FinanceSavingsMovementKind };

const inputClass = "flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";

export function FinanceSavings({ boxes, movements, month, onChanged }: Props) {
  const { user } = useAuth();
  const [boxDialog, setBoxDialog] = useState<BoxDialogState>({ open: false, box: null });
  const [movementDialog, setMovementDialog] = useState<MovementDialogState>({ open: false, box: null, movement: null, kind: "deposit" });
  const [deleteBox, setDeleteBox] = useState<FinanceSavingsBox | null>(null);
  const [deleteMovement, setDeleteMovement] = useState<FinanceSavingsMovement | null>(null);
  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [openingBalance, setOpeningBalance] = useState("0,00");
  const [movementKind, setMovementKind] = useState<FinanceSavingsMovementKind>("deposit");
  const [amount, setAmount] = useState("");
  const [movementDate, setMovementDate] = useState(todaySaoPaulo());
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const summary = useMemo(() => calculateSavingsSummary(movements, month, boxes), [movements, month, boxes]);
  const chart = useMemo(() => buildSavingsChart(movements, month, boxes), [movements, month, boxes]);
  const monthMovements = useMemo(() => movements
    .filter((movement) => movement.movement_date.startsWith(month.slice(0, 7)))
    .sort((a, b) => b.movement_date.localeCompare(a.movement_date) || b.created_at.localeCompare(a.created_at)), [movements, month]);

  useEffect(() => {
    if (!boxDialog.open) return;
    setName(boxDialog.box?.name ?? "");
    setTarget(centsToInput(boxDialog.box?.target_cents));
    setOpeningBalance(centsToInput(boxDialog.box?.opening_balance_cents ?? 0));
  }, [boxDialog]);

  useEffect(() => {
    if (!movementDialog.open) return;
    setMovementKind(movementDialog.movement?.kind ?? movementDialog.kind);
    setAmount(centsToInput(movementDialog.movement?.amount_cents));
    setMovementDate(movementDialog.movement?.movement_date ?? todaySaoPaulo());
    setNotes(movementDialog.movement?.notes ?? "");
  }, [movementDialog]);

  const openMovement = (box: FinanceSavingsBox, kind: FinanceSavingsMovementKind, movement: FinanceSavingsMovement | null = null) => {
    setMovementDialog({ open: true, box, kind, movement });
  };

  const saveBox = async () => {
    if (!user) return;
    const targetCents = target.trim() ? parseCurrencyToCents(target) : null;
    const openingBalanceCents = parseCurrencyToCents(openingBalance);
    if (name.trim().length < 2 || openingBalanceCents === null || openingBalanceCents < 0 || (target.trim() && (targetCents === null || targetCents < 0))) {
      toast.error("Informe um nome, um saldo inicial e uma meta válidos.");
      return;
    }
    setSaving(true);
    const values = { name: name.trim(), target_cents: targetCents, opening_balance_cents: openingBalanceCents };
    const { error } = boxDialog.box
      ? await supabase.from("finance_savings_boxes").update(values).eq("id", boxDialog.box.id)
      : await supabase.from("finance_savings_boxes").insert({ ...values, owner_id: user.id });
    setSaving(false);
    if (error) {
      toast.error(error.code === "23505" ? "Já existe uma caixinha com esse nome." : "Não foi possível salvar a caixinha.");
      return;
    }
    toast.success(boxDialog.box ? "Caixinha atualizada." : "Caixinha criada.");
    setBoxDialog({ open: false, box: null });
    await onChanged();
  };

  const saveMovement = async () => {
    if (!user || !movementDialog.box) return;
    const amountCents = parseCurrencyToCents(amount);
    if (amountCents === null || amountCents <= 0 || !movementDate) {
      toast.error("Informe um valor e uma data válidos.");
      return;
    }
    const currentBalance = getSavingsBoxBalance(movements, movementDialog.box.id, movementDialog.box.opening_balance_cents);
    const previousContribution = movementDialog.movement ? savingsMovementCents(movementDialog.movement) : 0;
    const nextContribution = movementKind === "deposit" ? amountCents : -amountCents;
    const projectedBalance = currentBalance - previousContribution + nextContribution;
    if (projectedBalance < 0) {
      toast.error("A retirada não pode deixar a caixinha com saldo negativo.");
      return;
    }
    setSaving(true);
    const values = {
      box_id: movementDialog.box.id,
      kind: movementKind,
      amount_cents: amountCents,
      movement_date: movementDate,
      notes: notes.trim() || null,
    };
    const { error } = movementDialog.movement
      ? await supabase.from("finance_savings_movements").update(values).eq("id", movementDialog.movement.id)
      : await supabase.from("finance_savings_movements").insert({ ...values, owner_id: user.id });
    setSaving(false);
    if (error) {
      toast.error("Não foi possível salvar o movimento.");
      return;
    }
    toast.success(movementKind === "deposit" ? "Valor guardado na caixinha." : "Retirada registrada.");
    setMovementDialog({ open: false, box: null, movement: null, kind: "deposit" });
    await onChanged();
  };

  const confirmDeleteBox = async () => {
    if (!deleteBox) return;
    setDeleting(true);
    const { error } = await supabase.from("finance_savings_boxes").delete().eq("id", deleteBox.id);
    setDeleting(false);
    if (error) return toast.error("Não foi possível excluir a caixinha.");
    toast.success("Caixinha e histórico excluídos.");
    setDeleteBox(null);
    await onChanged();
  return undefined;
};

  const confirmDeleteMovement = async () => {
    if (!deleteMovement) return;
    const balance = getSavingsBoxBalance(movements, deleteMovement.box_id);
    if (balance - savingsMovementCents(deleteMovement) < 0) {
      toast.error("Essa exclusão deixaria a caixinha negativa. Revise as retiradas primeiro.");
      setDeleteMovement(null);
      return;
    }
    setDeleting(true);
    const { error } = await supabase.from("finance_savings_movements").delete().eq("id", deleteMovement.id);
    setDeleting(false);
    if (error) return toast.error("Não foi possível excluir o movimento.");
    toast.success("Movimento excluído.");
    setDeleteMovement(null);
    await onChanged();
  return undefined;
};

  return (
    <div className="space-y-6 pt-5">
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border">
        <div className="bg-card p-4 sm:p-5">
          <p className="metric-label">Total guardado</p>
          <p className="mt-2 break-words text-xl font-semibold tabular-nums text-success sm:text-2xl">{formatBRL(summary.totalSaved)}</p>
          <p className="mt-2 text-xs text-muted-foreground">Soma de todas as caixinhas.</p>
        </div>
        <div className="bg-card p-4 sm:p-5">
          <p className="metric-label">Guardado neste mês</p>
          <p className="mt-2 break-words text-xl font-semibold tabular-nums sm:text-2xl">{formatBRL(summary.monthNet)}</p>
          <p className="mt-2 text-xs text-muted-foreground">Depósitos menos retiradas de {monthLabel(month).toLowerCase()}.</p>
        </div>
      </div>

      <section className="surface p-4 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="section-title flex items-center gap-2"><PiggyBank className="h-5 w-5 text-primary" />Minhas caixinhas</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">Separe objetivos e veja o saldo subir a cada depósito. Os valores ficam fora do saldo disponível.</p>
          </div>
          <Button onClick={() => setBoxDialog({ open: true, box: null })}><Plus className="mr-2 h-4 w-4" />Nova caixinha</Button>
        </div>

        {boxes.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-border p-8 text-center">
            <PiggyBank className="mx-auto h-8 w-8 text-primary" />
            <p className="mt-3 font-medium">Nenhuma caixinha criada</p>
            <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">Crie uma para reserva de emergência, viagem, equipamentos ou qualquer objetivo.</p>
            <Button className="mt-5" variant="outline" onClick={() => setBoxDialog({ open: true, box: null })}>Criar primeira caixinha</Button>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {boxes.map((box) => {
              const balance = getSavingsBoxBalance(movements, box.id, box.opening_balance_cents);
              const monthNet = movements
                .filter((movement) => movement.box_id === box.id && movement.movement_date.startsWith(month.slice(0, 7)))
                .reduce((total, movement) => total + savingsMovementCents(movement), 0);
              const progress = box.target_cents && box.target_cents > 0 ? Math.min(100, (balance / box.target_cents) * 100) : 0;
              return (
                <article key={box.id} className="min-w-0 rounded-xl border border-border bg-background/50 p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="break-words font-semibold">{box.name}</h3>
                      <p className="mt-1 text-xs text-muted-foreground">{monthNet >= 0 ? "+" : "−"}{formatBRL(Math.abs(monthNet))} neste mês</p>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <Button variant="ghost" size="icon" className="h-9 w-9" aria-label={`Editar ${box.name}`} onClick={() => setBoxDialog({ open: true, box })}><Pencil className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" className="h-9 w-9" aria-label={`Excluir ${box.name}`} onClick={() => setDeleteBox(box)}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </div>
                  <p className="mt-5 break-words text-2xl font-semibold tabular-nums text-success">{formatBRL(balance)}</p>
                  <p className="mt-1 text-xs text-muted-foreground">saldo atual</p>
                  <div className="mt-5">
                    <div className="mb-2 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                      <span className="flex min-w-0 items-center gap-1"><Target className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{box.target_cents ? `Meta ${formatBRL(box.target_cents)}` : "Sem meta definida"}</span></span>
                      {box.target_cents ? <span className="shrink-0 tabular-nums">{Math.round(progress)}%</span> : null}
                    </div>
                    {box.target_cents ? <Progress value={progress} aria-label={`Progresso da meta de ${box.name}`} /> : null}
                  </div>
                  <div className="mt-5 grid grid-cols-2 gap-2">
                    <Button size="sm" onClick={() => openMovement(box, "deposit")}><ArrowDownToLine className="mr-1.5 h-4 w-4" />Guardar</Button>
                    <Button size="sm" variant="outline" onClick={() => openMovement(box, "withdrawal")}><ArrowUpFromLine className="mr-1.5 h-4 w-4" />Retirar</Button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="surface p-4 sm:p-6">
        <div className="mb-5 flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          <div><h2 className="section-title">Evolução do total guardado</h2><p className="mt-1 text-sm text-muted-foreground">Saldo acumulado ao fim de cada mês, incluindo valores anteriores.</p></div>
        </div>
        <div className="h-64 w-full" aria-label="Gráfico da evolução das economias">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chart} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="label" stroke="hsl(var(--muted-foreground))" tickLine={false} axisLine={false} />
              <YAxis domain={[0, "auto"]} stroke="hsl(var(--muted-foreground))" tickLine={false} axisLine={false} width={54} tickFormatter={(value) => value >= 1000 ? `${Math.round(value / 1000)}k` : `${Math.round(value)}`} />
              <Tooltip formatter={(value) => formatBRL(Math.round(Number(value) * 100))} contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "0.75rem", color: "hsl(var(--foreground))" }} />
              <Area type="monotone" dataKey="Total" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.12} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="surface overflow-hidden">
        <div className="border-b border-border p-4 sm:p-5"><h2 className="section-title">Movimentos de {monthLabel(month).toLowerCase()}</h2><p className="mt-1 text-sm text-muted-foreground">Edite ou exclua depósitos e retiradas para corrigir o histórico.</p></div>
        {monthMovements.length === 0 ? <p className="p-5 text-sm text-muted-foreground">Nenhum depósito ou retirada neste mês.</p> : (
          <div className="divide-y divide-border">
            {monthMovements.map((movement) => {
              const box = boxes.find((item) => item.id === movement.box_id);
              const deposit = movement.kind === "deposit";
              return (
                <div key={movement.id} className="flex min-w-0 items-center gap-3 p-4">
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-sm font-medium">{box?.name ?? "Caixinha excluída"}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{formatDateBR(movement.movement_date)} · {deposit ? "Depósito" : "Retirada"}{movement.notes ? ` · ${movement.notes}` : ""}</p>
                  </div>
                  <p className={`shrink-0 text-sm font-semibold tabular-nums ${deposit ? "text-success" : "text-foreground"}`}>{deposit ? "+" : "−"}{formatBRL(movement.amount_cents)}</p>
                  <div className="flex shrink-0">
                    <Button variant="ghost" size="icon" className="h-9 w-9" aria-label="Editar movimento" disabled={!box} onClick={() => box && openMovement(box, movement.kind, movement)}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" className="h-9 w-9" aria-label="Excluir movimento" onClick={() => setDeleteMovement(movement)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <Dialog open={boxDialog.open} onOpenChange={(open) => setBoxDialog((current) => ({ ...current, open }))}>
        <DialogContent>
          <DialogHeader><DialogTitle>{boxDialog.box ? "Editar caixinha" : "Nova caixinha"}</DialogTitle><DialogDescription>Use um objetivo opcional para acompanhar o progresso sem alterar o caixa mensal.</DialogDescription></DialogHeader>
          <div className="space-y-2"><Label htmlFor="savings-box-name">Nome da caixinha</Label><Input id="savings-box-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Ex.: Reserva de emergência" maxLength={80} /></div>
          <div className="space-y-2"><Label htmlFor="savings-box-opening">Saldo inicial</Label><Input id="savings-box-opening" inputMode="decimal" value={openingBalance} onChange={(event) => setOpeningBalance(event.target.value)} placeholder="0,00" /><p className="text-xs text-muted-foreground">Valor que já estava guardado. Não conta como depósito do mês.</p></div>
          <div className="space-y-2"><Label htmlFor="savings-box-target">Meta (opcional)</Label><Input id="savings-box-target" inputMode="decimal" value={target} onChange={(event) => setTarget(event.target.value)} placeholder="0,00" /></div>
          <DialogFooter><Button variant="outline" onClick={() => setBoxDialog({ open: false, box: null })} disabled={saving}>Cancelar</Button><Button onClick={saveBox} disabled={saving}>{saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Salvar caixinha</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={movementDialog.open} onOpenChange={(open) => setMovementDialog((current) => ({ ...current, open }))}>
        <DialogContent>
          <DialogHeader><DialogTitle>{movementDialog.movement ? "Editar movimento" : movementKind === "deposit" ? "Guardar dinheiro" : "Retirar dinheiro"}</DialogTitle><DialogDescription>{movementDialog.box?.name} · saldo atual {formatBRL(movementDialog.box ? getSavingsBoxBalance(movements, movementDialog.box.id, movementDialog.box.opening_balance_cents) : 0)}</DialogDescription></DialogHeader>
          <div className="space-y-2"><Label htmlFor="savings-movement-kind">Tipo</Label><select id="savings-movement-kind" className={inputClass} value={movementKind} onChange={(event) => setMovementKind(event.target.value as FinanceSavingsMovementKind)}><option value="deposit">Depósito</option><option value="withdrawal">Retirada</option></select></div>
          <div className="space-y-2"><Label htmlFor="savings-movement-amount">Valor</Label><Input id="savings-movement-amount" inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="0,00" /></div>
          <div className="space-y-2"><Label htmlFor="savings-movement-date">Data</Label><Input id="savings-movement-date" type="date" value={movementDate} onChange={(event) => setMovementDate(event.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor="savings-movement-notes">Observação (opcional)</Label><Textarea id="savings-movement-notes" value={notes} onChange={(event) => setNotes(event.target.value)} rows={2} maxLength={300} /></div>
          <DialogFooter><Button variant="outline" onClick={() => setMovementDialog({ open: false, box: null, movement: null, kind: "deposit" })} disabled={saving}>Cancelar</Button><Button onClick={saveMovement} disabled={saving}>{saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Salvar movimento</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={Boolean(deleteBox)} onOpenChange={(open) => !open && setDeleteBox(null)}>
        <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Excluir caixinha?</AlertDialogTitle><AlertDialogDescription>“{deleteBox?.name}” e todo o histórico de depósitos e retiradas serão excluídos. Essa ação não pode ser desfeita.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel disabled={deleting}>Cancelar</AlertDialogCancel><AlertDialogAction onClick={confirmDeleteBox} disabled={deleting} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Excluir caixinha</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={Boolean(deleteMovement)} onOpenChange={(open) => !open && setDeleteMovement(null)}>
        <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Excluir movimento?</AlertDialogTitle><AlertDialogDescription>O saldo da caixinha será recalculado sem este {deleteMovement?.kind === "deposit" ? "depósito" : "retirada"}.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel disabled={deleting}>Cancelar</AlertDialogCancel><AlertDialogAction onClick={confirmDeleteMovement} disabled={deleting} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Excluir movimento</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
