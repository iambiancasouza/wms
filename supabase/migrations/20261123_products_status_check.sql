-- Status válidos de um produto da coleção. O antigo 'finished' não é mais
-- usado: terminar um produto o leva para finished_products e o tira da
-- coleção (ou o transforma no frasco novo). A trava impede que um status
-- fora da lista volte a ser gravado. Pode ser rodada mais de uma vez.
--
-- Se falhar com "violates check constraint", ainda há produtos com outro
-- status; confira com:
--   select status, count(*) from public.products group by status;
alter table public.products
  drop constraint if exists products_status_check;

alter table public.products
  add constraint products_status_check
  check (status in ('closed', 'open', 'paused'));
