import { createClient } from '@/lib/supabase/client'

export async function createNotification(
  title: string,
  message: string,
  type: string
) {
  const supabase = createClient()

  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser()

  if (userError || !user) {
    console.error('Usuário não autenticado')
    return
  }

  const { error } = await supabase.from('notifications').insert({
    user_id: user.id,
    title,
    message,
    type
  })

  if (error) {
    console.error('Erro ao criar notificação:', error)
  }
}

export async function getNotifications(userId: string) {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) throw error

  return data
}

export async function deleteNotification(userId: string, notificationId: string) {
  const supabase = createClient()

  const { error } = await supabase
    .from('notifications')
    .delete()
    .eq('id', notificationId)
    .eq('user_id', userId)

  if (error) throw error
}

export async function markAllNotificationsAsRead(userId: string) {
  const supabase = createClient()

  const { error } = await supabase
    .from('notifications')
    .update({ read: true })
    .eq('user_id', userId)
    .or('read.is.null,read.eq.false')

  if (error) throw error
}