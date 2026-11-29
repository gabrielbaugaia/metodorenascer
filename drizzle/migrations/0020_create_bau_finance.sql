create table if not exists public.finance_clients (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  profile_id uuid references public.profiles(id) on delete set null,
  name text not null check (char_length(trim(name)) between 2 and 160),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, owner_id)
);
grant select, insert, update, delete on public.finance_clients to authenticated;
grant all on public.finance_clients to service_role;
alter table public.finance_clients enable row level security;
create policy "Finance clients owner select" on public.finance_clients for select to authenticated using (owner_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'admin')));
create policy "Finance clients owner insert" on public.finance_clients for insert to authenticated with check (owner_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'admin')));
create policy "Finance clients owner update" on public.finance_clients for update to authenticated using (owner_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'admin'))) with check (owner_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'admin')));
create policy "Finance clients owner delete" on public.finance_clients for delete to authenticated using (owner_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'admin')));

create table if not exists public.finance_series (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  client_id uuid,
  kind text not null check (kind in ('income', 'expense')),
  description text not null check (char_length(trim(description)) between 2 and 200),
  category text not null,
  expected_cents bigint not null check (expected_cents > 0),
  due_day integer not null check (due_day between 1 and 31),
  start_month date not null,
  end_month date,
  active boolean not null default true,
  notes text,
  seed_key text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, owner_id),
  foreign key (client_id, owner_id) references public.finance_clients(id, owner_id) on delete set null,
  check (end_month is null or end_month >= start_month),
  check ((kind = 'income' and category in ('personal', 'salario', 'decimo_terceiro', 'outros')) or (kind = 'expense' and category in ('moradia', 'alimentacao', 'saude', 'transporte', 'profissional', 'lazer', 'outros')))
);
grant select, insert, update, delete on public.finance_series to authenticated;
grant all on public.finance_series to service_role;
alter table public.finance_series enable row level security;
create policy "Finance series owner select" on public.finance_series for select to authenticated using (owner_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'admin')));
create policy "Finance series owner insert" on public.finance_series for insert to authenticated with check (owner_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'admin')));
create policy "Finance series owner update" on public.finance_series for update to authenticated using (owner_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'admin'))) with check (owner_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'admin')));
create policy "Finance series owner delete" on public.finance_series for delete to authenticated using (owner_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'admin')));

create table if not exists public.finance_transactions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  client_id uuid,
  series_id uuid,
  kind text not null check (kind in ('income', 'expense')),
  description text not null check (char_length(trim(description)) between 2 and 200),
  category text not null,
  expected_cents bigint not null check (expected_cents > 0),
  actual_cents bigint check (actual_cents is null or actual_cents >= 0),
  due_date date not null,
  competence_month date not null,
  actual_date date,
  notes text,
  seed_key text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (client_id, owner_id) references public.finance_clients(id, owner_id) on delete set null,
  foreign key (series_id, owner_id) references public.finance_series(id, owner_id) on delete cascade,
  check (competence_month = date_trunc('month', competence_month)::date),
  check ((actual_cents is null) = (actual_date is null)),
  check ((kind = 'income' and category in ('personal', 'salario', 'decimo_terceiro', 'outros')) or (kind = 'expense' and category in ('moradia', 'alimentacao', 'saude', 'transporte', 'profissional', 'lazer', 'outros')))
);
grant select, insert, update, delete on public.finance_transactions to authenticated;
grant all on public.finance_transactions to service_role;
alter table public.finance_transactions enable row level security;
create policy "Finance transactions owner select" on public.finance_transactions for select to authenticated using (owner_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'admin')));
create policy "Finance transactions owner insert" on public.finance_transactions for insert to authenticated with check (owner_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'admin')));
create policy "Finance transactions owner update" on public.finance_transactions for update to authenticated using (owner_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'admin'))) with check (owner_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'admin')));
create policy "Finance transactions owner delete" on public.finance_transactions for delete to authenticated using (owner_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'admin')));

create table if not exists public.finance_month_settings (
  owner_id uuid not null references public.profiles(id) on delete cascade,
  month date not null,
  opening_expected_cents bigint not null default 0,
  opening_actual_cents bigint not null default 0,
  savings_goal_cents bigint check (savings_goal_cents is null or savings_goal_cents >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (owner_id, month),
  check (month = date_trunc('month', month)::date)
);
grant select, insert, update, delete on public.finance_month_settings to authenticated;
grant all on public.finance_month_settings to service_role;
alter table public.finance_month_settings enable row level security;
create policy "Finance settings owner select" on public.finance_month_settings for select to authenticated using (owner_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'admin')));
create policy "Finance settings owner insert" on public.finance_month_settings for insert to authenticated with check (owner_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'admin')));
create policy "Finance settings owner update" on public.finance_month_settings for update to authenticated using (owner_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'admin'))) with check (owner_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'admin')));
create policy "Finance settings owner delete" on public.finance_month_settings for delete to authenticated using (owner_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'admin')));

create unique index if not exists finance_clients_owner_name_idx on public.finance_clients (owner_id, lower(name));
create index if not exists finance_clients_profile_idx on public.finance_clients (profile_id);
create unique index if not exists finance_series_seed_idx on public.finance_series (owner_id, seed_key) where seed_key is not null;
create index if not exists finance_series_owner_month_idx on public.finance_series (owner_id, start_month, end_month) where active;
create unique index if not exists finance_transactions_series_month_idx on public.finance_transactions (series_id, competence_month) where series_id is not null;
create unique index if not exists finance_transactions_seed_idx on public.finance_transactions (owner_id, seed_key) where seed_key is not null;
create index if not exists finance_transactions_owner_competence_idx on public.finance_transactions (owner_id, competence_month, kind);
create index if not exists finance_transactions_owner_due_idx on public.finance_transactions (owner_id, due_date) where actual_cents is null;
create index if not exists finance_transactions_owner_actual_idx on public.finance_transactions (owner_id, actual_date, kind) where actual_date is not null;

drop trigger if exists finance_clients_updated_at on public.finance_clients;
create trigger finance_clients_updated_at before update on public.finance_clients for each row execute function public.update_updated_at_column();
drop trigger if exists finance_series_updated_at on public.finance_series;
create trigger finance_series_updated_at before update on public.finance_series for each row execute function public.update_updated_at_column();
drop trigger if exists finance_transactions_updated_at on public.finance_transactions;
create trigger finance_transactions_updated_at before update on public.finance_transactions for each row execute function public.update_updated_at_column();
drop trigger if exists finance_month_settings_updated_at on public.finance_month_settings;
create trigger finance_month_settings_updated_at before update on public.finance_month_settings for each row execute function public.update_updated_at_column();

create or replace function public.finance_ensure_month(p_month date)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := (select auth.uid());
  v_month date := date_trunc('month', p_month)::date;
begin
  if v_uid is null or not public.has_role(v_uid, 'admin') then
    raise exception 'Acesso restrito ao administrador proprietário';
  end if;
  if p_month is null then
    raise exception 'Mês obrigatório';
  end if;

  insert into public.finance_transactions (
    owner_id, client_id, series_id, kind, description, category,
    expected_cents, due_date, competence_month, notes
  )
  select
    s.owner_id, s.client_id, s.id, s.kind, s.description, s.category,
    s.expected_cents,
    make_date(
      extract(year from v_month)::integer,
      extract(month from v_month)::integer,
      least(s.due_day, extract(day from (v_month + interval '1 month - 1 day'))::integer)
    ),
    v_month,
    s.notes
  from public.finance_series s
  where s.owner_id = v_uid
    and s.active
    and s.start_month <= v_month
    and (s.end_month is null or s.end_month >= v_month)
  on conflict (series_id, competence_month) where series_id is not null do nothing;
end;
$$;
revoke execute on function public.finance_ensure_month(date) from public, anon;
grant execute on function public.finance_ensure_month(date) to authenticated, service_role;
