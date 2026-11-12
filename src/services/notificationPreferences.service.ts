import { createClient } from '@/lib/supabase/client'
import { NotificationPreferencesUpdate } from '@/types/notifications'

export async function getNotificationPreferences(userId: string) {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('notification_preferences')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle()

  if (error) throw error

  return data
}

export async function saveNotificationPreferences(
  userId: string,
  preferences: NotificationPreferencesUpdate
) {
  const supabase = createClient()

  const { error } = await supabase.from('notification_preferences').upsert(
    {
      user_id: userId,
      ...preferences,
      updated_at: new Date().toISOString()
    },
    { onConflict: 'user_id' }
  )

  if (error) throw error
}
