ALTER TABLE public.finance_transactions
  ADD COLUMN wealth_category TEXT;

ALTER TABLE public.finance_transactions
  ADD CONSTRAINT finance_transactions_wealth_category_valid
  CHECK (wealth_category IS NULL OR wealth_category IN ('fixed_costs', 'leisure', 'travel'));

CREATE INDEX finance_transactions_wealth_actual_idx
  ON public.finance_transactions (owner_id, actual_date)
  WHERE wealth_category IS NOT NULL;

CREATE TABLE public.finance_wealth_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  effective_month DATE NOT NULL,
  reference_income_cents BIGINT NOT NULL DEFAULT 1831315 CHECK (reference_income_cents >= 0),
  fixed_costs_bps INTEGER NOT NULL DEFAULT 5000 CHECK (fixed_costs_bps BETWEEN 0 AND 10000),
  emergency_bps INTEGER NOT NULL DEFAULT 2000 CHECK (emergency_bps BETWEEN 0 AND 10000),
  investments_bps INTEGER NOT NULL DEFAULT 1500 CHECK (investments_bps BETWEEN 0 AND 10000),
  leisure_bps INTEGER NOT NULL DEFAULT 1000 CHECK (leisure_bps BETWEEN 0 AND 10000),
  travel_bps INTEGER NOT NULL DEFAULT 500 CHECK (travel_bps BETWEEN 0 AND 10000),
  include_extra_income BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT finance_wealth_plans_percent_total CHECK (fixed_costs_bps + emergency_bps + investments_bps + leisure_bps + travel_bps = 10000),
  UNIQUE (owner_id, effective_month)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.finance_wealth_plans TO authenticated;
GRANT ALL ON public.finance_wealth_plans TO service_role;
ALTER TABLE public.finance_wealth_plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Wealth plans owner select" ON public.finance_wealth_plans FOR SELECT TO authenticated USING (owner_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Wealth plans owner insert" ON public.finance_wealth_plans FOR INSERT TO authenticated WITH CHECK (owner_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Wealth plans owner update" ON public.finance_wealth_plans FOR UPDATE TO authenticated USING (owner_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'admin'))) WITH CHECK (owner_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Wealth plans owner delete" ON public.finance_wealth_plans FOR DELETE TO authenticated USING (owner_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'admin')));
CREATE INDEX finance_wealth_plans_owner_month_idx ON public.finance_wealth_plans (owner_id, effective_month DESC);
CREATE TRIGGER finance_wealth_plans_updated_at BEFORE UPDATE ON public.finance_wealth_plans FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.finance_wealth_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  category TEXT NOT NULL CHECK (category IN ('fixed_costs', 'emergency', 'investments', 'leisure', 'travel')),
  opening_balance_cents BIGINT NOT NULL DEFAULT 0 CHECK (opening_balance_cents >= 0),
  opening_balance_date DATE,
  target_cents BIGINT CHECK (target_cents IS NULL OR target_cents >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT finance_wealth_categories_opening_date CHECK (opening_balance_cents = 0 OR opening_balance_date IS NOT NULL),
  UNIQUE (owner_id, category),
  UNIQUE (id, owner_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.finance_wealth_categories TO authenticated;
GRANT ALL ON public.finance_wealth_categories TO service_role;
ALTER TABLE public.finance_wealth_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Wealth categories owner select" ON public.finance_wealth_categories FOR SELECT TO authenticated USING (owner_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Wealth categories owner insert" ON public.finance_wealth_categories FOR INSERT TO authenticated WITH CHECK (owner_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Wealth categories owner update" ON public.finance_wealth_categories FOR UPDATE TO authenticated USING (owner_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'admin'))) WITH CHECK (owner_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Wealth categories owner delete" ON public.finance_wealth_categories FOR DELETE TO authenticated USING (owner_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'admin')));
CREATE TRIGGER finance_wealth_categories_updated_at BEFORE UPDATE ON public.finance_wealth_categories FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.finance_wealth_movements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  category TEXT NOT NULL CHECK (category IN ('fixed_costs', 'emergency', 'investments', 'leisure', 'travel')),
  kind TEXT NOT NULL CHECK (kind IN ('deposit', 'withdrawal')),
  amount_cents BIGINT NOT NULL CHECK (amount_cents > 0),
  movement_date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT finance_wealth_movements_category_owner_fk FOREIGN KEY (category, owner_id) REFERENCES public.finance_wealth_categories(category, owner_id) ON DELETE CASCADE
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.finance_wealth_movements TO authenticated;
GRANT ALL ON public.finance_wealth_movements TO service_role;
ALTER TABLE public.finance_wealth_movements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Wealth movements owner select" ON public.finance_wealth_movements FOR SELECT TO authenticated USING (owner_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Wealth movements owner insert" ON public.finance_wealth_movements FOR INSERT TO authenticated WITH CHECK (owner_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Wealth movements owner update" ON public.finance_wealth_movements FOR UPDATE TO authenticated USING (owner_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'admin'))) WITH CHECK (owner_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Wealth movements owner delete" ON public.finance_wealth_movements FOR DELETE TO authenticated USING (owner_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'admin')));
CREATE INDEX finance_wealth_movements_owner_date_idx ON public.finance_wealth_movements (owner_id, movement_date DESC);
CREATE INDEX finance_wealth_movements_category_date_idx ON public.finance_wealth_movements (owner_id, category, movement_date);
CREATE TRIGGER finance_wealth_movements_updated_at BEFORE UPDATE ON public.finance_wealth_movements FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE FUNCTION public.finance_wealth_movement_guard()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  category_opening BIGINT;
  category_opening_date DATE;
  available_balance BIGINT;
BEGIN
  SELECT opening_balance_cents, opening_balance_date
    INTO category_opening, category_opening_date
    FROM public.finance_wealth_categories
   WHERE owner_id = NEW.owner_id AND category = NEW.category;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Cadastre o saldo e a meta da categoria antes de movimentar.';
  END IF;

  IF NEW.kind = 'withdrawal' THEN
    available_balance := category_opening;
    available_balance := available_balance + COALESCE((
      SELECT SUM(CASE WHEN kind = 'deposit' THEN amount_cents ELSE -amount_cents END)
        FROM public.finance_wealth_movements
       WHERE owner_id = NEW.owner_id
         AND category = NEW.category
         AND id <> NEW.id
         AND movement_date <= NEW.movement_date
         AND (category_opening_date IS NULL OR movement_date >= category_opening_date)
    ), 0);
    available_balance := available_balance - COALESCE((
      SELECT SUM(actual_cents)
        FROM public.finance_transactions
       WHERE owner_id = NEW.owner_id
         AND wealth_category = NEW.category
         AND actual_cents IS NOT NULL
         AND actual_date <= NEW.movement_date
         AND (category_opening_date IS NULL OR actual_date >= category_opening_date)
    ), 0);

    IF NEW.amount_cents > available_balance THEN
      RAISE EXCEPTION 'A retirada excede o saldo real disponível nesta categoria.';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER finance_wealth_movement_guard
BEFORE INSERT OR UPDATE ON public.finance_wealth_movements
FOR EACH ROW EXECUTE FUNCTION public.finance_wealth_movement_guard();

COMMENT ON COLUMN public.finance_transactions.wealth_category IS 'Classificação patrimonial opcional da despesa existente; não cria lançamento duplicado.';
COMMENT ON TABLE public.finance_wealth_movements IS 'Aportes e retiradas internas; nunca geram receitas ou despesas financeiras.';