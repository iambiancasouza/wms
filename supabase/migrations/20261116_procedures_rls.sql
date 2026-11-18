-- Cada usuário só vê e altera os próprios procedimentos
alter table public.procedures enable row level security;

drop policy if exists "Users can view own procedures" on public.procedures;
create policy "Users can view own procedures"
  on public.procedures for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own procedures" on public.procedures;
create policy "Users can insert own procedures"
  on public.procedures for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own procedures" on public.procedures;
create policy "Users can update own procedures"
  on public.procedures for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own procedures" on public.procedures;
create policy "Users can delete own procedures"
  on public.procedures for delete
  to authenticated
  using (auth.uid() = user_id);

create index if not exists procedures_user_id_date_idx
  on public.procedures (user_id, date desc);
