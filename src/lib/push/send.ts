import { sendNotification, setVapidDetails, WebPushError } from 'web-push'
import type { AdminClient } from '@/lib/supabase/admin'
import type { PushPayload } from '@/types/notifications'

let isConfigured = false

function configureVapid() {
  if (isConfigured) return

  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
  const privateKey = process.env.VAPID_PRIVATE_KEY
  const subject = process.env.VAPID_SUBJECT

  if (!publicKey || !privateKey || !subject) {
    throw new Error('Chaves VAPID não configuradas')
  }

  setVapidDetails(subject, publicKey, privateKey)
  isConfigured = true
}

// Envia para todos os aparelhos do usuário e remove inscrições expiradas
export async function sendPushToUser(
  supabase: AdminClient,
  userId: string,
  payload: PushPayload
) {
  configureVapid()

  const { data: subscriptions, error } = await supabase
    .from('push_subscriptions')
    .select('endpoint, p256dh, auth')
    .eq('user_id', userId)

  if (error) throw error
  if (!subscriptions?.length) return 0

  const expiredEndpoints: string[] = []
  let delivered = 0

  await Promise.all(
    subscriptions.map(async ({ endpoint, p256dh, auth }) => {
      try {
        await sendNotification(
          { endpoint, keys: { p256dh, auth } },
          JSON.stringify(payload)
        )
        delivered++
      } catch (sendError) {
        // 404/410: o aparelho cancelou a inscrição ou ela expirou
        if (
          sendError instanceof WebPushError &&
          (sendError.statusCode === 404 || sendError.statusCode === 410)
        ) {
          expiredEndpoints.push(endpoint)
          return
        }

        console.error('Erro ao enviar push:', sendError)
      }
    })
  )

  if (expiredEndpoints.length) {
    await supabase
      .from('push_subscriptions')
      .delete()
      .in('endpoint', expiredEndpoints)
  }

  return delivered
}
