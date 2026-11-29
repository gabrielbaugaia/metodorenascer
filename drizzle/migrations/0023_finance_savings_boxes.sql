create table if not exists public.finance_savings_boxes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 2 and 80),
  target_cents bigint check (target_cents is null or target_cents >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, owner_id)
);
grant select, insert, update, delete on public.finance_savings_boxes to authenticated;
grant all on public.finance_savings_boxes to service_role;
alter table public.finance_savings_boxes enable row level security;
create policy "Finance savings boxes owner select" on public.finance_savings_boxes for select to authenticated using (owner_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'admin')));
create policy "Finance savings boxes owner insert" on public.finance_savings_boxes for insert to authenticated with check (owner_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'admin')));
create policy "Finance savings boxes owner update" on public.finance_savings_boxes for update to authenticated using (owner_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'admin'))) with check (owner_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'admin')));
create policy "Finance savings boxes owner delete" on public.finance_savings_boxes for delete to authenticated using (owner_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'admin')));

create table if not exists public.finance_savings_movements (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  box_id uuid not null,
  kind text not null check (kind in ('deposit', 'withdrawal')),
  amount_cents bigint not null check (amount_cents > 0),
  movement_date date not null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (box_id, owner_id) references public.finance_savings_boxes(id, owner_id) on delete cascade
);
grant select, insert, update, delete on public.finance_savings_movements to authenticated;
grant all on public.finance_savings_movements to service_role;
alter table public.finance_savings_movements enable row level security;
create policy "Finance savings movements owner select" on public.finance_savings_movements for select to authenticated using (owner_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'admin')));
create policy "Finance savings movements owner insert" on public.finance_savings_movements for insert to authenticated with check (owner_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'admin')) and exists (select 1 from public.finance_savings_boxes b where b.id = box_id and b.owner_id = (select auth.uid())));
create policy "Finance savings movements owner update" on public.finance_savings_movements for update to authenticated using (owner_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'admin'))) with check (owner_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'admin')) and exists (select 1 from public.finance_savings_boxes b where b.id = box_id and b.owner_id = (select auth.uid())));
create policy "Finance savings movements owner delete" on public.finance_savings_movements for delete to authenticated using (owner_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'admin')));

create unique index if not exists finance_savings_boxes_owner_name_idx on public.finance_savings_boxes (owner_id, lower(name));
create index if not exists finance_savings_movements_owner_date_idx on public.finance_savings_movements (owner_id, movement_date);
create index if not exists finance_savings_movements_box_date_idx on public.finance_savings_movements (box_id, movement_date);

drop trigger if exists finance_savings_boxes_updated_at on public.finance_savings_boxes;
create trigger finance_savings_boxes_updated_at before update on public.finance_savings_boxes for each row execute function public.update_updated_at_column();
drop trigger if exists finance_savings_movements_updated_at on public.finance_savings_movements;
create trigger finance_savings_movements_updated_at before update on public.finance_savings_movements for each row execute function public.update_updated_at_column();