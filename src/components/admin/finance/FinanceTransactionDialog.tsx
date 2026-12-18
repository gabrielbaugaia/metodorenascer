import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  centsToInput,
  dueDateForMonth,
  parseCurrencyToCents,
  shiftMonth,
  todaySaoPaulo,
  type FinanceClient,
  type FinanceKind,
  type FinanceTransaction,
} from "@/lib/finance";

interface ProfileOption { id: string; full_name: string | null }

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  kind: FinanceKind;
  month: string;
  transaction: FinanceTransaction | null;
  clients: FinanceClient[];
  profiles: ProfileOption[];
  onSaved: () => Promise<void>;
}

const inputClass = "flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";

export function FinanceTransactionDialog({ open, onOpenChange, kind, month, transaction, clients, profiles, onSaved }: Props) {
  const { user } = useAuth();
  const [saving, setSaving] = useState(false);
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(kind === "income" ? "personal" : "moradia");
  const [expected, setExpected] = useState("");
  const [dueDate, setDueDate] = useState(dueDateForMonth(month, 10));
  const [recurring, setRecurring] = useState(false);
  const [scope, setScope] = useState<"single" | "future">("single");
  const [settlement, setSettlement] = useState<"pending" | "partial" | "settled">("pending");
  const [actual, setActual] = useState("");
  const [actualDate, setActualDate] = useState(todaySaoPaulo());
  const [notes, setNotes] = useState("");
  const [payerName, setPayerName] = useState("");
  const [payerNotes, setPayerNotes] = useState("");
  const [profileId, setProfileId] = useState("");

  useEffect(() => {
    if (!open) return;
    const client = clients.find((item) => item.id === transaction?.client_id);
    setDescription(transaction?.description ?? "");
    setCategory(transaction?.category ?? (kind === "income" ? "personal" : "moradia"));
    setExpected(centsToInput(transaction?.expected_cents));
    setDueDate(transaction?.due_date ?? dueDateForMonth(month, 10));
    setRecurring(Boolean(transaction?.series_id));
    setScope("single");
    const status = transaction?.actual_cents === null || transaction?.actual_cents === undefined
      ? "pending"
      : transaction.actual_cents >= transaction.expected_cents ? "settled" : "partial";
    setSettlement(status);
    setActual(centsToInput(transaction?.actual_cents));
    setActualDate(transaction?.actual_date ?? todaySaoPaulo());
    setNotes(transaction?.notes ?? "");
    setPayerName(client?.name ?? "");
    setPayerNotes(client?.notes ?? "");
    setProfileId(client?.profile_id ?? "");
  }, [open, transaction, clients, kind, month]);

  const categories = kind === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const save = async () => {
    if (!user) return;
    const expectedCents = parseCurrencyToCents(expected);
    if (!description.trim() || !expectedCents || expectedCents <= 0 || !dueDate) {
      toast.error("Preencha descrição, valor e vencimento válidos.");
      return;
    }
    let actualCents: number | null = null;
    let effectiveDate: string | null = null;
    if (settlement !== "pending") {
      actualCents = settlement === "settled" && !actual.trim() ? expectedCents : parseCurrencyToCents(actual);
      if (actualCents === null || actualCents <= 0 || !actualDate) {
        toast.error("Informe o valor e a data efetivos.");
        return;
      }
      if (settlement === "partial" && actualCents >= expectedCents) {
        toast.error("No lançamento parcial, o valor efetivo deve ser menor que o previsto.");
        return;
      }
      effectiveDate = actualDate;
    }

    setSaving(true);
    try {
      let clientId: string | null = null;
      if (kind === "income" && payerName.trim()) {
        const existing = clients.find((item) => item.name.trim().toLowerCase() === payerName.trim().toLowerCase());
        if (existing) {
          clientId = existing.id;
          const { error } = await supabase.from("finance_clients").update({
            name: payerName.trim(), profile_id: profileId || null, notes: payerNotes.trim() || null,
          }).eq("id", existing.id);
          if (error) throw error;
        } else {
          const { data, error } = await supabase.from("finance_clients").insert({
            owner_id: user.id, name: payerName.trim(), profile_id: profileId || null, notes: payerNotes.trim() || null,
          }).select("id").single();
          if (error) throw error;
          clientId = data.id;
        }
      }

      const values = {
        client_id: clientId,
        description: description.trim(),
        category,
        expected_cents: expectedCents,
        actual_cents: actualCents,
        actual_date: effectiveDate,
        notes: notes.trim() || null,
      };
      const seriesValues = {
        client_id: clientId,
        description: description.trim(),
        category,
        expected_cents: expectedCents,
        notes: notes.trim() || null,
      };

      if (transaction) {
        const competenceMonth = dueDate.slice(0, 7) + "-01";
        const { error } = await supabase.from("finance_transactions").update({
          ...values,
          due_date: dueDate,
          competence_month: competenceMonth,
          series_id: recurring ? transaction.series_id : null,
        }).eq("id", transaction.id);
        if (error) throw error;

        if (transaction.series_id && recurring && scope === "future") {
          const dueDay = Number(dueDate.slice(8, 10));
          const { error: seriesError } = await supabase.from("finance_series").update({
            ...seriesValues,
            due_day: dueDay,
          }).eq("id", transaction.series_id);
          if (seriesError) throw seriesError;
          const { data: futureRows, error: futureError } = await supabase.from("finance_transactions")
            .select("id,competence_month")
            .eq("series_id", transaction.series_id)
            .gt("competence_month", transaction.competence_month)
            .is("actual_cents", null);
          if (futureError) throw futureError;
          for (const row of futureRows ?? []) {
            const { error } = await supabase.from("finance_transactions").update({
              client_id: clientId,
              description: description.trim(),
              category,
              expected_cents: expectedCents,
              due_date: dueDateForMonth(row.competence_month, dueDay),
              notes: notes.trim() || null,
            }).eq("id", row.id);
            if (error) throw error;
          }
        } else if (!transaction.series_id && recurring) {
          const { error } = await supabase.from("finance_series").insert({
            owner_id: user.id,
            ...seriesValues,
            kind,
            due_day: Number(dueDate.slice(8, 10)),
            start_month: shiftMonth(transaction.competence_month, 1),
          });
          if (error) throw error;
        } else if (transaction.series_id && !recurring && scope === "single") {
          const { error } = await supabase.from("finance_series_exclusions").upsert({
            owner_id: user.id,
            series_id: transaction.series_id,
            month: transaction.competence_month,
          });
          if (error) throw error;
        } else if (transaction.series_id && !recurring && scope === "future") {
          const { error } = await supabase.from("finance_series").update({ active: false, end_month: null }).eq("id", transaction.series_id);
          if (error) throw error;
          const { error: deleteError } = await supabase.from("finance_transactions").delete()
            .eq("series_id", transaction.series_id)
            .gt("competence_month", transaction.competence_month)
            .is("actual_cents", null);
          if (deleteError) throw deleteError;
        }
      } else {
        let seriesId: string | null = null;
        if (recurring) {
          const { data, error } = await supabase.from("finance_series").insert({
            owner_id: user.id,
            ...seriesValues,
            kind,
            due_day: Number(dueDate.slice(8, 10)),
            start_month: month,
          }).select("id").single();
          if (error) throw error;
          seriesId = data.id;
        }
        const { error } = await supabase.from("finance_transactions").insert({
          owner_id: user.id,
          ...values,
          kind,
          series_id: seriesId,
          due_date: dueDate,
          competence_month: month,
        });
        if (error) throw error;
      }

      await supabase.rpc("finance_ensure_month", { p_month: month });
      await onSaved();
      toast.success(transaction ? "Lançamento atualizado." : kind === "income" ? "Recebimento criado." : "Despesa criada.");
      onOpenChange(false);
    } catch (error) {
      console.error("Finance save error", error);
      toast.error("Não foi possível salvar. Confira os dados e tente novamente.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{transaction ? "Editar" : "Nova"} {kind === "income" ? "entrada" : "saída"}</DialogTitle>
          <DialogDescription>Valores em reais, com vencimento e competência mensal. Nada é confirmado sem sua ação.</DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 sm:grid-cols-2">
          {kind === "income" && (
            <>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="finance-payer">Pagador/cliente</Label>
                <Input id="finance-payer" list="finance-payers" value={payerName} onChange={(event) => setPayerName(event.target.value)} placeholder="Nome livre ou cliente existente" />
                <datalist id="finance-payers">{clients.map((client) => <option key={client.id} value={client.name} />)}</datalist>
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="finance-profile">Vincular a cliente do sistema (opcional)</Label>
                <select id="finance-profile" className={inputClass} value={profileId} onChange={(event) => {
                  const id = event.target.value;
                  setProfileId(id);
                  if (!payerName && id) setPayerName(profiles.find((profile) => profile.id === id)?.full_name ?? "");
                }}>
                  <option value="">Sem vínculo</option>
                  {profiles.map((profile) => <option key={profile.id} value={profile.id}>{profile.full_name || "Cliente sem nome"}</option>)}
                </select>
              </div>
            </>
          )}

          <div className="space-y-2 sm:col-span-2"><Label htmlFor="finance-description">Descrição</Label><Input id="finance-description" value={description} onChange={(event) => setDescription(event.target.value)} placeholder={kind === "income" ? "Ex.: Consultoria mensal" : "Ex.: Aluguel"} /></div>
          <div className="space-y-2"><Label htmlFor="finance-category">Categoria</Label><select id="finance-category" className={inputClass} value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div>
          <div className="space-y-2"><Label htmlFor="finance-expected">Valor previsto</Label><Input id="finance-expected" inputMode="decimal" value={expected} onChange={(event) => setExpected(event.target.value)} placeholder="0,00" /></div>
          <div className="space-y-2"><Label htmlFor="finance-due">Vencimento</Label><Input id="finance-due" type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor="finance-settlement">Situação</Label><select id="finance-settlement" className={inputClass} value={settlement} onChange={(event) => setSettlement(event.target.value as typeof settlement)}><option value="pending">{kind === "income" ? "A receber" : "Pendente"}</option><option value="partial">Parcial</option><option value="settled">{kind === "income" ? "Recebido" : "Pago"}</option></select></div>

          {settlement !== "pending" && (
            <>
              <div className="space-y-2"><Label htmlFor="finance-actual">Valor efetivo</Label><Input id="finance-actual" inputMode="decimal" value={actual} onChange={(event) => setActual(event.target.value)} placeholder={expected || "0,00"} /></div>
              <div className="space-y-2"><Label htmlFor="finance-actual-date">Data efetiva</Label><Input id="finance-actual-date" type="date" value={actualDate} onChange={(event) => setActualDate(event.target.value)} /></div>
            </>
          )}

          <div className="space-y-2 sm:col-span-2"><Label htmlFor="finance-notes">Notas do lançamento</Label><Textarea id="finance-notes" value={notes} onChange={(event) => setNotes(event.target.value)} rows={2} /></div>
          {kind === "income" && <div className="space-y-2 sm:col-span-2"><Label htmlFor="finance-payer-notes">Notas do pagador</Label><Textarea id="finance-payer-notes" value={payerNotes} onChange={(event) => setPayerNotes(event.target.value)} rows={2} /></div>}

          <div className="flex min-h-14 items-center justify-between gap-4 rounded-lg border border-border p-3 sm:col-span-2">
            <div><Label htmlFor="finance-recurring" className="cursor-pointer">Recorrência mensal</Label><p className="text-xs text-muted-foreground">Gera o lançamento nos meses seguintes sem alterar o histórico.</p></div>
            <Switch id="finance-recurring" checked={recurring} onCheckedChange={setRecurring} />
          </div>

          {transaction?.series_id && (
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="finance-scope">Aplicar alteração</Label>
              <select id="finance-scope" className={inputClass} value={scope} onChange={(event) => setScope(event.target.value as typeof scope)}>
                <option value="single">Somente este mês</option>
                <option value="future">Deste mês em diante</option>
              </select>
              <p className="text-xs text-muted-foreground">Meses anteriores e pagamentos já confirmados de meses futuros são preservados.</p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>Cancelar</Button>
          <Button type="button" onClick={save} disabled={saving}>{saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Salvar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
