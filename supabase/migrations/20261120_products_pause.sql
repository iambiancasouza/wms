-- Produto pausado (status 'paused'): dia em que a pausa começou. Depois de
-- 30 dias ainda pausado, o app lembra a pessoa que o produto está parado
alter table public.products
  add column if not exists paused_at date;
