ALTER TABLE public.finance_savings_boxes
  ADD COLUMN opening_balance_cents BIGINT NOT NULL DEFAULT 0;

ALTER TABLE public.finance_savings_boxes
  ADD CONSTRAINT finance_savings_boxes_opening_balance_nonnegative
  CHECK (opening_balance_cents >= 0);

COMMENT ON COLUMN public.finance_savings_boxes.opening_balance_cents IS 'Saldo já existente ao cadastrar a caixinha, separado dos movimentos mensais.';