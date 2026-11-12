import { NextResponse, type NextRequest } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { runReminders } from '@/lib/push/reminders'

export const maxDuration = 60

// Chamada pelo pg_cron do Supabase a cada 15 minutos
async function handler(request: NextRequest) {
  const secret = process.env.CRON_SECRET
  const authorization = request.headers.get('authorization')

  if (!secret || authorization !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  }

  try {
    const result = await runReminders(createAdminClient())
    return NextResponse.json(result)
  } catch (error) {
    console.error('Erro ao enviar lembretes:', error)
    return NextResponse.json(
      { error: 'Erro ao enviar lembretes' },
      { status: 500 }
    )
  }
}

export { handler as GET, handler as POST }
