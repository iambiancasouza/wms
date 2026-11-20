import { Database } from '@/types/database.types'

export type NotificationPreferences =
  Database['public']['Tables']['notification_preferences']['Row']

export type NotificationPreferencesUpdate = Omit<
  Database['public']['Tables']['notification_preferences']['Update'],
  'user_id' | 'updated_at'
>

export type PushSubscriptionRow =
  Database['public']['Tables']['push_subscriptions']['Row']

// Conteúdo que o sw.js recebe e mostra na notificação
export interface PushPayload {
  title: string
  body: string
  url?: string
}

export const DEFAULT_NOTIFICATION_PREFERENCES: Omit<
  NotificationPreferences,
  'user_id' | 'updated_at'
> = {
  routine_reminders: true,
  morning_time: '08:00',
  night_time: '21:00',
  streak_reminders: true,
  expiry_reminders: true,
  timezone: 'America/Sao_Paulo'
}

export type ReminderKind =
  | 'routine_morning'
  | 'routine_night'
  | 'streak_risk'
  | 'expiry_30'
  | 'expiry_7'
  | 'procedure_eve'
  | 'procedure_day'
  | 'product_paused'
