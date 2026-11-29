CREATE OR REPLACE FUNCTION public.finance_wealth_movement_guard()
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
    available_balance := CASE
      WHEN category_opening_date IS NULL OR category_opening_date <= NEW.movement_date THEN category_opening
      ELSE 0
    END;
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