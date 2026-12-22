-- DESFAZ docs/seguranca/migracao-pendente-acessos.sql, devolvendo as regras exatamente como estavam em 22/12/2026.
-- A migração foi aplicada em 22/12/2026; este arquivo NÃO foi executado e exige nova autorização.
-- Usar somente se a migração causar falha em um fluxo legítimo. Não altera linhas.

CREATE POLICY "Users can insert own subscription" ON public.subscriptions
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can insert own protocols" ON public.protocolos
  FOR INSERT TO public WITH CHECK (auth.uid() = user_id);

DROP TRIGGER IF EXISTS trial_usage_guard ON public.trial_usage;
DROP FUNCTION IF EXISTS public.trial_usage_guard();
