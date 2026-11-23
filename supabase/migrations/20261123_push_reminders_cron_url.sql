-- A URL do app chamada pelo cron de lembretes passa a vir do Vault (segredo
-- 'app_url'), como o CRON_SECRET. Trocar de domínio não exige mais reagendar
-- o cron nem editar migrações:
--   select vault.update_secret(
--     (select id from vault.secrets where name = 'app_url'),
--     'https://novo-dominio.com'
--   );
-- Substitui o agendamento de 20261112_push_reminders_cron.sql. Pode ser rodada
-- mais de uma vez.

-- Na primeira vez, guarda o domínio atual: os lembretes continuam chegando
-- sem nenhum passo manual
do $$
begin
  if not exists (select 1 from vault.secrets where name = 'app_url') then
    perform vault.create_secret(
      'https://www.wheresmyskincare.app',
      'app_url',
      'URL base do app chamada pelo cron de lembretes (sem barra no final)'
    );
  end if;
end
$$;

select cron.unschedule('push-reminders')
where exists (select 1 from cron.job where jobname = 'push-reminders');

select cron.schedule(
  'push-reminders',
  '*/15 * * * *',
  $$
  select net.http_post(
    url := (
      select decrypted_secret
      from vault.decrypted_secrets
      where name = 'app_url'
    ) || '/api/cron/notifications',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (
        select decrypted_secret
        from vault.decrypted_secrets
        where name = 'cron_secret'
      )
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 30000
  );
  $$
);
