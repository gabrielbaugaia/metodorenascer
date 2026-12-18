import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";

type Request = {
  id: string;
  email: string | null;
  full_name: string | null;
  had_active_plan: boolean;
  note: string | null;
  requested_at: string;
};

/** Pedidos de exclusão de conta que o app não conseguiu concluir sozinho. Some quando não há nenhum. */
export function AccountDeletionRequests() {
  const [requests, setRequests] = useState<Request[]>([]);

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from("account_deletion_requests")
      .select("id, email, full_name, had_active_plan, note, requested_at")
      .eq("status", "pending")
      .order("requested_at", { ascending: true })
      .limit(50);
    if (!error) setRequests(data ?? []);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const conclude = async (id: string) => {
    const { error } = await supabase
      .from("account_deletion_requests")
      .update({ status: "completed", completed_at: new Date().toISOString() })
      .eq("id", id);
    if (error) {
      toast.error("Não foi possível marcar como concluído.");
      return;
    }
    toast.success("Pedido marcado como concluído.");
    setRequests((list) => list.filter((r) => r.id !== id));
  };

  if (requests.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Pedidos de exclusão de conta pendentes</CardTitle>
        <CardDescription>
          O aluno pediu a exclusão pelo aplicativo e ela não terminou sozinha. Exclua o cliente na lista abaixo e marque
          o pedido como concluído somente depois de confirmar o cancelamento da cobrança e a remoção dos dados e arquivos.
          O prazo informado ao aluno é de 15 dias.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {requests.map((r) => (
          <div key={r.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-t border-border pt-3 first:border-t-0 first:pt-0">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{r.full_name || r.email || "Aluno"}</p>
              <p className="truncate text-xs text-muted-foreground">
                {r.email} · pedido em {new Date(r.requested_at).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })}
                {r.had_active_plan ? " · tinha plano ativo: conferir cobrança no Asaas" : ""}
              </p>
              {r.note ? <p className="text-xs text-muted-foreground">{r.note}</p> : null}
            </div>
            <Button size="sm" variant="outline" className="shrink-0" onClick={() => conclude(r.id)}>
              Concluído
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
