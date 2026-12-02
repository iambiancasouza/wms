-- Catálogo de produtos por código de barras, usado pelo scanner do cadastro.
-- Guarda o que as APIs externas (Open Beauty Facts, Cosmos) devolveram e o que
-- os próprios usuários cadastraram, para não repetir consultas e para servir de
-- base a um catálogo próprio no futuro. `source` diz de onde veio o dado (e a
-- foto), para saber depois o que pode ser redistribuído.
-- Só o servidor (secret key) lê e escreve: o RLS fica ligado e sem regras, e o
-- navegador acessa o catálogo pela rota /api/catalog. Pode ser rodada mais de uma vez
create table if not exists public.product_catalog (
  barcode text primary key check (barcode ~ '^[0-9]{8,14}$'),
  name text not null,
  brand text,
  category text,
  image_url text,
  source text not null check (source in ('openbeautyfacts', 'cosmos', 'usuario')),
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.product_catalog enable row level security;

-- Código de barras do produto na coleção (opcional: cadastro manual não tem)
alter table public.products add column if not exists barcode text;

-- Fotos do catálogo: públicas para leitura, enviadas só pelo servidor
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'catalog',
  'catalog',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

drop policy if exists "Catalog images are publicly readable" on storage.objects;
create policy "Catalog images are publicly readable"
  on storage.objects for select
  using (bucket_id = 'catalog');
