-- APLICADA no banco em uso em 22/12/2026 (04:03 America/Sao_Paulo, 07:04 UTC), em transação, com autorização expressa do proprietário.
-- NÃO reaplicar. Registro do que foi executado; para desfazer, usar migracao-pendente-acessos-rollback.sql. Contexto: docs/seguranca/migracao-pendente-acessos.md.
-- Fecha três permissões que deixam o próprio aluno alterar o que decide o acesso dele.
-- Não apaga nem altera nenhuma linha existente.

-- 1) Assinatura: o aluno não cria mais a própria linha. Continuam criando: administrador, servidor (Asaas, convite por link, criação de cliente).
DROP POLICY IF EXISTS "Users can insert own subscription" ON public.subscriptions;

-- 2) Protocolo: o aluno não cria mais o próprio protocolo. Continuam criando: administrador e as funções do servidor (geração e transcrição).
DROP POLICY IF EXISTS "Users can insert own protocols" ON public.protocolos;

-- 3) Contador do período de teste: o aluno continua podendo marcar uso, mas nunca desmarcar, diminuir ou pular contagem.
--    Servidor (sem usuário na sessão) e administrador seguem livres para corrigir.
CREATE OR REPLACE FUNCTION public.trial_usage_guard()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL OR public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RETURN NEW;
  END IF;
  NEW.id := OLD.id;
  NEW.user_id := OLD.user_id;
  NEW.used_workout := COALESCE(OLD.used_workout, false) OR COALESCE(NEW.used_workout, false);
  NEW.used_diet := COALESCE(OLD.used_diet, false) OR COALESCE(NEW.used_diet, false);
  NEW.used_mindset := COALESCE(OLD.used_mindset, false) OR COALESCE(NEW.used_mindset, false);
  NEW.used_recipe_count := GREATEST(COALESCE(OLD.used_recipe_count, 0),
    LEAST(COALESCE(NEW.used_recipe_count, 0), COALESCE(OLD.used_recipe_count, 0) + 1));
  NEW.used_support_count := GREATEST(COALESCE(OLD.used_support_count, 0),
    LEAST(COALESCE(NEW.used_support_count, 0), COALESCE(OLD.used_support_count, 0) + 1));
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trial_usage_guard ON public.trial_usage;
CREATE TRIGGER trial_usage_guard
  BEFORE UPDATE ON public.trial_usage
  FOR EACH ROW EXECUTE FUNCTION public.trial_usage_guard();
