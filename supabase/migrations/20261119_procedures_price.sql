alter table public.procedures
  add column if not exists price numeric(10, 2);
