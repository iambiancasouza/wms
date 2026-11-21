import type { AdminClient } from '@/lib/supabase/admin'
import { sendPushToUser } from '@/lib/push/send'
import {
  addDaysToDateKey,
  daysBetweenDateKeys,
  getLocalTime,
  timeToMinutes,
  type LocalTime
} from '@/lib/push/time'
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  type NotificationPreferences,
  type PushPayload,
  type ReminderKind
} from '@/types/notifications'
import { ROUTINE_REGISTER_URL } from '@/lib/home'

// Janela após o horário marcado em que o lembrete ainda vale; o cron roda a
// cada 15 min, então a janela cobre atrasos sem mandar lembrete fora de hora
const SEND_WINDOW_MINUTES = 120
const STREAK_RISK_TIME = '19:00'
const EXPIRY_CHECK_TIME = '10:00'
const STREAK_MIN_DAYS = 2
const ROUTINE_HISTORY_DAYS = 400
const PROCEDURE_EVE_TIME = '19:00'
const PROCEDURE_DAY_TIME = '08:00'
const PAUSED_CHECK_TIME = '10:00'
const PAUSED_REMINDER_DAYS = 30

interface Reminder {
  kind: ReminderKind
  refKey: string
  payload: PushPayload
}

function isWithinWindow(local: LocalTime, time: string) {
  const start = timeToMinutes(time)
  return local.minutes >= start && local.minutes < start + SEND_WINDOW_MINUTES
}

function getStreakUntilYesterday(routineDates: Set<string>, todayKey: string) {
  let streak = 0
  let day = addDaysToDateKey(todayKey, -1)

  while (routineDates.has(day)) {
    streak++
    day = addDaysToDateKey(day, -1)
  }

  return streak
}

function formatDaysLeft(daysLeft: number) {
  if (daysLeft === 0) return 'hoje'
  if (daysLeft === 1) return 'amanhã'
  return `em ${daysLeft} dias`
}

async function getRoutineReminders(
  supabase: AdminClient,
  userId: string,
  local: LocalTime,
  preferences: Omit<NotificationPreferences, 'user_id' | 'updated_at'>
) {
  const wantsMorning =
    preferences.routine_reminders &&
    isWithinWindow(local, preferences.morning_time)
  const wantsNight =
    preferences.routine_reminders &&
    isWithinWindow(local, preferences.night_time)
  const wantsStreak =
    preferences.streak_reminders && isWithinWindow(local, STREAK_RISK_TIME)

  if (!wantsMorning && !wantsNight && !wantsStreak) return []

  const { data: routines, error } = await supabase
    .from('user_routines')
    .select('routine_date, period')
    .eq('user_id', userId)
    .gte('routine_date', addDaysToDateKey(local.dateKey, -ROUTINE_HISTORY_DAYS))

  if (error) throw error

  const todayPeriods = new Set(
    (routines ?? [])
      .filter(routine => routine.routine_date?.slice(0, 10) === local.dateKey)
      .map(routine => routine.period)
  )
  const reminders: Reminder[] = []

  if (wantsMorning && !todayPeriods.has('diurna')) {
    reminders.push({
      kind: 'routine_morning',
      refKey: local.dateKey,
      payload: {
        title: '☀️ Bom dia!',
        body: 'Hora da sua rotina da manhã. Sua pele agradece.',
        url: ROUTINE_REGISTER_URL
      }
    })
  }

  if (wantsNight && !todayPeriods.has('noturna')) {
    reminders.push({
      kind: 'routine_night',
      refKey: local.dateKey,
      payload: {
        title: '🌙 Rotina da noite',
        body: 'Antes de dormir, que tal fazer sua rotina de skincare?',
        url: ROUTINE_REGISTER_URL
      }
    })
  }

  if (wantsStreak && todayPeriods.size === 0) {
    const routineDates = new Set(
      (routines ?? [])
        .map(routine => routine.routine_date?.slice(0, 10))
        .filter((date): date is string => Boolean(date))
    )
    const streak = getStreakUntilYesterday(routineDates, local.dateKey)

    if (streak >= STREAK_MIN_DAYS) {
      reminders.push({
        kind: 'streak_risk',
        refKey: local.dateKey,
        payload: {
          title: '🔥 Sua sequência está em risco',
          body: `Você está há ${streak} dias seguidos cuidando da pele. Registre sua rotina hoje para não perder!`,
          url: ROUTINE_REGISTER_URL
        }
      })
    }
  }

  return reminders
}

async function getExpiryReminders(
  supabase: AdminClient,
  userId: string,
  local: LocalTime
) {
  const { data: products, error } = await supabase
    .from('products')
    .select('id, name, expiry_date')
    .eq('user_id', userId)
    .neq('status', 'finished')
    .not('expiry_date', 'is', null)
    .lte('expiry_date', addDaysToDateKey(local.dateKey, 30))
    .gte('expiry_date', local.dateKey)

  if (error) throw error

  // Um aviso aos 30 dias e outro na última semana, por produto
  return (products ?? []).map(product => {
    const daysLeft = daysBetweenDateKeys(
      local.dateKey,
      product.expiry_date!.slice(0, 10)
    )

    return {
      kind: (daysLeft <= 7 ? 'expiry_7' : 'expiry_30') as ReminderKind,
      refKey: product.id,
      name: product.name,
      daysLeft
    }
  })
}


// Procedimento marcado: aviso na véspera à noite e outro no dia, de manhã
async function getProcedureReminders(supabase: AdminClient, userId: string, local: LocalTime) {
  const isEve = isWithinWindow(local, PROCEDURE_EVE_TIME)
  const isDay = isWithinWindow(local, PROCEDURE_DAY_TIME)
  if (!isEve && !isDay) return []

  const targetKey = isEve ? addDaysToDateKey(local.dateKey, 1) : local.dateKey
  const nextKey = addDaysToDateKey(targetKey, 1)
  const { data: procedures, error } = await supabase
    .from('procedures')
    .select('id, name, date, next_session')
    .eq('user_id', userId)
    .or(
      `and(date.gte.${targetKey},date.lt.${nextKey}),and(next_session.gte.${targetKey},next_session.lt.${nextKey})`
    )

  if (error) throw error

  const kind: ReminderKind = isEve ? 'procedure_eve' : 'procedure_day'

  // A data entra na chave: se a sessão for remarcada, o aviso volta a valer
  return (procedures ?? []).map(procedure => ({
    kind,
    refKey: `${procedure.id}:${targetKey}`,
    name: procedure.name
  }))
}

// Produto ainda pausado depois de 30 dias: lembra a pessoa que ele está
// parado. A data da pausa entra na chave, então cada nova pausa avisa de novo
async function getPausedReminders(supabase: AdminClient, userId: string, local: LocalTime) {
  if (!isWithinWindow(local, PAUSED_CHECK_TIME)) return []

  const { data: products, error } = await supabase
    .from('products')
    .select('id, name, paused_at')
    .eq('user_id', userId)
    .eq('status', 'paused')
    .not('paused_at', 'is', null)
    .lte('paused_at', addDaysToDateKey(local.dateKey, -PAUSED_REMINDER_DAYS))

  if (error) throw error

  return (products ?? []).map(product => ({
    kind: 'product_paused' as ReminderKind,
    refKey: `${product.id}:${product.paused_at!.slice(0, 10)}`,
    name: product.name
  }))
}

// Registra os lembretes e devolve só os que ainda não tinham sido enviados
async function claimReminders(
  supabase: AdminClient,
  userId: string,
  items: { kind: ReminderKind; refKey: string }[]
) {
  if (!items.length) return new Set<string>()

  const { data, error } = await supabase
    .from('push_notification_log')
    .upsert(
      items.map(({ kind, refKey }) => ({
        user_id: userId,
        kind,
        ref_key: refKey
      })),
      { onConflict: 'user_id,kind,ref_key', ignoreDuplicates: true }
    )
    .select('kind, ref_key')

  if (error) throw error

  return new Set((data ?? []).map(row => `${row.kind}:${row.ref_key}`))
}

async function deliver(
  supabase: AdminClient,
  userId: string,
  payload: PushPayload
) {
  const delivered = await sendPushToUser(supabase, userId, payload)

  // Também fica registrado no sininho do app, para quem perder o push
  await supabase.from('notifications').insert({
    user_id: userId,
    title: payload.title,
    message: payload.body,
    type: 'reminder'
  })

  return delivered
}

async function processUser(
  supabase: AdminClient,
  userId: string,
  storedPreferences: NotificationPreferences | undefined,
  now: Date
) {
  const preferences = storedPreferences ?? DEFAULT_NOTIFICATION_PREFERENCES
  const local = getLocalTime(now, preferences.timezone)
  let sent = 0

  const routineReminders = await getRoutineReminders(
    supabase,
    userId,
    local,
    preferences
  )
  const claimedRoutine = await claimReminders(supabase, userId, routineReminders)

  for (const reminder of routineReminders) {
    if (!claimedRoutine.has(`${reminder.kind}:${reminder.refKey}`)) continue
    sent += await deliver(supabase, userId, reminder.payload)
  }

  if (
    preferences.expiry_reminders &&
    isWithinWindow(local, EXPIRY_CHECK_TIME)
  ) {
    const expiring = await getExpiryReminders(supabase, userId, local)
    const claimedExpiry = await claimReminders(supabase, userId, expiring)
    const toNotify = expiring
      .filter(item => claimedExpiry.has(`${item.kind}:${item.refKey}`))
      .sort((a, b) => a.daysLeft - b.daysLeft)

    // Vários produtos no mesmo dia viram uma notificação só
    if (toNotify.length === 1) {
      const [product] = toNotify
      sent += await deliver(supabase, userId, {
        title: '⏳ Produto perto de vencer',
        body: `${product.name} vence ${formatDaysLeft(product.daysLeft)}. Que tal priorizá-lo na rotina?`,
        url: '/collection/products'
      })
    } else if (toNotify.length > 1) {
      sent += await deliver(supabase, userId, {
        title: '⏳ Produtos perto de vencer',
        body: `${toNotify.length} produtos vencem nos próximos dias. O primeiro é ${toNotify[0].name}, ${formatDaysLeft(toNotify[0].daysLeft)}.`,
        url: '/collection/products'
      })
    }
  }

  const procedures = await getProcedureReminders(supabase, userId, local)
  const claimedProcedures = await claimReminders(supabase, userId, procedures)

  for (const procedure of procedures) {
    if (!claimedProcedures.has(`${procedure.kind}:${procedure.refKey}`)) continue
    const isEve = procedure.kind === 'procedure_eve'
    sent += await deliver(supabase, userId, {
      title: isEve ? '📅 Procedimento amanhã' : '📅 Procedimento hoje',
      body: isEve
        ? `Amanhã você tem ${procedure.name}. Confira os cuidados antes da sessão.`
        : `Hoje é dia de ${procedure.name}. Não esqueça!`,
      url: '/collection/procedures'
    })
  }

  const paused = await getPausedReminders(supabase, userId, local)
  const claimedPaused = await claimReminders(supabase, userId, paused)

  for (const product of paused) {
    if (!claimedPaused.has(`${product.kind}:${product.refKey}`)) continue
    sent += await deliver(supabase, userId, {
      title: '⏸️ Produto pausado',
      body: `${product.name} está pausado há ${PAUSED_REMINDER_DAYS} dias. Quer voltar a usar?`,
      url: '/collection/products'
    })
  }

  return sent
}

export async function runReminders(supabase: AdminClient, now = new Date()) {
  const { data: subscriptions, error } = await supabase
    .from('push_subscriptions')
    .select('user_id')

  if (error) throw error

  const userIds = Array.from(new Set((subscriptions ?? []).map(s => s.user_id)))
  if (!userIds.length) return { users: 0, sent: 0 }

  const { data: preferences, error: preferencesError } = await supabase
    .from('notification_preferences')
    .select('*')
    .in('user_id', userIds)

  if (preferencesError) throw preferencesError

  const preferencesByUser = new Map(
    (preferences ?? []).map(preference => [preference.user_id, preference])
  )

  let sent = 0

  for (const userId of userIds) {
    try {
      sent += await processUser(
        supabase,
        userId,
        preferencesByUser.get(userId),
        now
      )
    } catch (userError) {
      // Um usuário com problema não impede os demais de receberem
      console.error(`Erro ao processar lembretes de ${userId}:`, userError)
    }
  }

  return { users: userIds.length, sent }
}
