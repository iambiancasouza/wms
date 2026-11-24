-- Estado da pele passa a ser identificado pelo dia local do aparelho
-- (mood_date, yyyy-MM-dd), como as rotinas. Antes, o "dia" de um registro era
-- calculado pelo horário de Brasília no banco e pelo horário do aparelho no
-- app; fora desse fuso, perto da meia-noite, os dois discordavam e a pessoa
-- não conseguia registrar o dia seguinte. Pode ser rodada mais de uma vez.

alter table public.skin_moods
  add column if not exists mood_date date;

-- Registros antigos: mesmo dia que o índice anterior considerava
update public.skin_moods
set mood_date = (coalesce(created_at, now()) at time zone 'America/Sao_Paulo')::date
where mood_date is null;

-- O padrão mantém funcionando a versão do app que ainda não envia o dia
-- (entre rodar esta migração e o deploy terminar)
alter table public.skin_moods
  alter column mood_date set default ((now() at time zone 'America/Sao_Paulo')::date),
  alter column mood_date set not null;

drop index if exists public.skin_moods_user_day_unique_idx;

create unique index if not exists skin_moods_user_mood_date_unique_idx
  on public.skin_moods (user_id, mood_date);
