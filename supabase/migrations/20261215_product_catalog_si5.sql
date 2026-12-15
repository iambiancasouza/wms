-- O SI5 Global entra no lugar do Cosmos como fonte do catálogo (nenhum produto
-- chegou a ser guardado com origem 'cosmos'). Pode ser rodada mais de uma vez
alter table public.product_catalog
  drop constraint if exists product_catalog_source_check;

alter table public.product_catalog
  add constraint product_catalog_source_check
  check (source in ('openbeautyfacts', 'si5', 'usuario'));
