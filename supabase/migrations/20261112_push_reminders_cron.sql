-- Agenda o envio dos lembretes: a cada 15 minutos o banco chama a rota do app.
-- Requer as extensões pg_cron e pg_net ativas.
--
-- Antes de rodar, guarde a senha do cron no Vault (o mesmo valor de CRON_SECRET
-- configurado na Vercel), trocando <CRON_SECRET>:
--   select vault.create_secret('<CRON_SECRET>', 'cron_secret');

select cron.unschedule('push-reminders')
where exists (select 1 from cron.job where jobname = 'push-reminders');

select cron.schedule(
  'push-reminders',
  '*/15 * * * *',
  $$
  select net.http_post(
    url := 'https://www.wheresmyskincare.app/api/cron/notifications',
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
