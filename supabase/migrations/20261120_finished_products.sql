-- Histórico de produtos terminados: guarda se a pessoa compraria de novo
alter table public.finished_products
  add column if not exists would_rebuy boolean;

-- Cada usuário só vê e altera o próprio histórico
alter table public.finished_products enable row level security;

drop policy if exists "Users can view own finished products" on public.finished_products;
create policy "Users can view own finished products"
  on public.finished_products for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own finished products" on public.finished_products;
create policy "Users can insert own finished products"
  on public.finished_products for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own finished products" on public.finished_products;
create policy "Users can update own finished products"
  on public.finished_products for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own finished products" on public.finished_products;
create policy "Users can delete own finished products"
  on public.finished_products for delete
  to authenticated
  using (auth.uid() = user_id);

create index if not exists finished_products_user_id_finished_at_idx
  on public.finished_products (user_id, finished_at desc);
