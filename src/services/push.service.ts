import { createClient } from '@/lib/supabase/client'

export async function savePushSubscription(
  userId: string,
  subscription: PushSubscription
) {
  const supabase = createClient()
  const { endpoint, keys } = subscription.toJSON()

  if (!endpoint || !keys?.p256dh || !keys?.auth) {
    throw new Error('Inscrição de push inválida')
  }

  const { error } = await supabase.from('push_subscriptions').upsert(
    {
      user_id: userId,
      endpoint,
      p256dh: keys.p256dh,
      auth: keys.auth,
      user_agent: navigator.userAgent
    },
    { onConflict: 'endpoint' }
  )

  if (error) throw error
}

export async function deletePushSubscription(endpoint: string) {
  const supabase = createClient()

  const { error } = await supabase
    .from('push_subscriptions')
    .delete()
    .eq('endpoint', endpoint)

  if (error) throw error
}

export async function sendTestPush() {
  const response = await fetch('/api/push/test', { method: 'POST' })

  if (!response.ok) throw new Error('Erro ao enviar notificação de teste')

  const { delivered } = (await response.json()) as { delivered: number }
  return delivered
}
