import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { sendPushToUser } from '@/lib/push/send'

// Envia uma notificação de teste para os aparelhos do próprio usuário logado
export async function POST() {
  const supabase = await createClient()
  const {
    data: { user }
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  }

  try {
    const delivered = await sendPushToUser(createAdminClient(), user.id, {
      title: '🌿 Tudo certo!',
      body: 'Suas notificações do WMS estão funcionando.',
      url: '/profile'
    })

    return NextResponse.json({ delivered })
  } catch (error) {
    console.error('Erro ao enviar push de teste:', error)
    return NextResponse.json(
      { error: 'Erro ao enviar notificação de teste' },
      { status: 500 }
    )
  }
}
