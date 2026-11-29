create table if not exists public.finance_series_exclusions (
  owner_id uuid not null references public.profiles(id) on delete cascade,
  series_id uuid not null,
  month date not null,
  created_at timestamptz not null default now(),
  primary key (series_id, month),
  foreign key (series_id, owner_id) references public.finance_series(id, owner_id) on delete cascade,
  check (month = date_trunc('month', month)::date)
);
grant select, insert, update, delete on public.finance_series_exclusions to authenticated;
grant all on public.finance_series_exclusions to service_role;
alter table public.finance_series_exclusions enable row level security;
create policy "Finance exclusions owner select" on public.finance_series_exclusions for select to authenticated using (owner_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'admin')));
create policy "Finance exclusions owner insert" on public.finance_series_exclusions for insert to authenticated with check (owner_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'admin')));
create policy "Finance exclusions owner update" on public.finance_series_exclusions for update to authenticated using (owner_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'admin'))) with check (owner_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'admin')));
create policy "Finance exclusions owner delete" on public.finance_series_exclusions for delete to authenticated using (owner_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'admin')));
create index if not exists finance_exclusions_owner_month_idx on public.finance_series_exclusions (owner_id, month);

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
    and not exists (
      select 1 from public.finance_series_exclusions e
      where e.series_id = s.id and e.month = v_month
    )
  on conflict (series_id, competence_month) where series_id is not null do nothing;
end;
$$;
revoke execute on function public.finance_ensure_month(date) from public, anon;
grant execute on function public.finance_ensure_month(date) to authenticated, service_role;
