import { Check, Pencil, Plus, Trash2, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  categoryLabel,
  financeStatus,
  formatBRL,
  formatDateBR,
  statusLabel,
  type FinanceClient,
  type FinanceKind,
  type FinanceTransaction,
} from "@/lib/finance";
import { cn } from "@/lib/utils";

interface Props {
  kind: FinanceKind;
  transactions: FinanceTransaction[];
  clients: FinanceClient[];
  today: string;
  onNew: () => void;
  onEdit: (transaction: FinanceTransaction) => void;
  onDelete: (transaction: FinanceTransaction) => void;
  onToggle: (transaction: FinanceTransaction) => void;
}

export function FinanceTransactionList({ kind, transactions, clients, today, onNew, onEdit, onDelete, onToggle }: Props) {
  const expected = transactions.reduce((total, row) => total + row.expected_cents, 0);
  const confirmed = transactions.reduce((total, row) => total + (row.actual_cents ?? 0), 0);
  const remaining = transactions.reduce((total, row) => total + Math.max(row.expected_cents - (row.actual_cents ?? 0), 0), 0);
  const overdue = transactions.reduce((total, row) => {
    const left = Math.max(row.expected_cents - (row.actual_cents ?? 0), 0);
    return row.due_date < today ? total + left : total;
  }, 0);
  const items = [...transactions].sort((a, b) => a.due_date.localeCompare(b.due_date) || a.description.localeCompare(b.description));

  return (
    <div className="space-y-5 pt-4">
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border lg:grid-cols-4">
        {[
          ["Previsto", expected],
          [kind === "income" ? "Recebido nestes lançamentos" : "Pago nestes lançamentos", confirmed],
          ["Faltante", remaining],
          ["Em atraso", overdue],
        ].map(([label, value]) => (
          <div key={String(label)} className="min-w-0 bg-card p-4">
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="mt-1 break-words text-lg font-semibold tabular-nums">{formatBRL(Number(value))}</p>
          </div>
        ))}
      </div>

      {items.length === 0 ? (
        <div className="surface-quiet flex flex-col items-center gap-4 px-5 py-12 text-center">
          <p className="text-sm text-muted-foreground">Nenhum lançamento neste mês.</p>
          <Button onClick={onNew}><Plus className="mr-2 h-4 w-4" />{kind === "income" ? "Novo recebimento" : "Nova despesa"}</Button>
        </div>
      ) : (
        <div className="surface divide-y divide-border overflow-hidden">
          {items.map((transaction) => {
            const status = financeStatus(transaction, today);
            const client = clients.find((item) => item.id === transaction.client_id);
            const isSettled = transaction.actual_cents !== null && transaction.actual_cents >= transaction.expected_cents;
            return (
              <article key={transaction.id} className="flex min-w-0 flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="break-words font-semibold">{transaction.description}</h3>
                    <span className={cn("status-label", status === "settled" ? "status-label-success" : status === "overdue" ? "status-label-danger" : status === "partial" ? "status-label-warning" : "status-label-neutral")}>
                      {statusLabel(status, kind)}
                    </span>
                    {transaction.series_id && <span className="status-label status-label-neutral">Mensal</span>}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {client?.name ? `${client.name} · ` : ""}{categoryLabel(kind, transaction.category)} · vence em {formatDateBR(transaction.due_date)}
                  </p>
                  {transaction.actual_date && <p className="text-xs text-muted-foreground">{kind === "income" ? "Recebido" : "Pago"} em {formatDateBR(transaction.actual_date)} · {formatBRL(transaction.actual_cents ?? 0)}</p>}
                  {transaction.notes && <p className="break-words text-xs text-muted-foreground">{transaction.notes}</p>}
                </div>
                <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center">
                  <p className="text-xl font-semibold tabular-nums lg:min-w-32 lg:text-right">{formatBRL(transaction.expected_cents)}</p>
                  <div className="flex flex-wrap gap-2">
                    <Button variant={isSettled ? "outline" : "default"} size="sm" className="min-h-10" onClick={() => onToggle(transaction)}>
                      {isSettled ? <Undo2 className="mr-1.5 h-4 w-4" /> : <Check className="mr-1.5 h-4 w-4" />}
                      {isSettled ? "Desmarcar" : transaction.actual_cents !== null ? "Concluir" : kind === "income" ? "Recebi" : "Paguei"}
                    </Button>
                    <Button variant="outline" size="icon" className="h-10 w-10" aria-label={`Editar ${transaction.description}`} onClick={() => onEdit(transaction)}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" className="h-10 w-10 text-destructive" aria-label={`Excluir ${transaction.description}`} onClick={() => onDelete(transaction)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
