import { NextResponse, type NextRequest } from 'next/server'
import { createAdminClient, type AdminClient } from '@/lib/supabase/admin'

// Tabelas com dados do usuário, apagadas na ordem: primeiro o que depende de
// outros registros (logs, inscrições, rotinas), por último os produtos
const USER_TABLES = [
  'push_notification_log',
  'push_subscriptions',
  'notification_preferences',
  'notifications',
  'skin_moods',
  'user_routines',
  'procedures',
  'finished_products',
  'products'
] as const

// Pastas de arquivos do usuário no Storage: <bucket>/<user_id>/...
const USER_BUCKETS = ['avatars', 'products'] as const

async function removeUserFiles(supabase: AdminClient, userId: string) {
  for (const bucket of USER_BUCKETS) {
    const { data: files, error } = await supabase.storage
      .from(bucket)
      .list(userId, { limit: 1000 })

    if (error) throw error
    if (!files?.length) continue

    const { error: removeError } = await supabase.storage
      .from(bucket)
      .remove(files.map(file => `${userId}/${file.name}`))

    if (removeError) throw removeError
  }
}

// Exclui a conta de quem fez a chamada: identifica o usuário pelo token da
// sessão, apaga dados, arquivos e por fim o login. Só roda no servidor, com a
// secret key; o navegador nunca a vê
export async function DELETE(request: NextRequest) {
  const token = request.headers
    .get('authorization')
    ?.replace(/^Bearer\s+/i, '')

  if (!token) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  }

  const supabase = createAdminClient()
  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser(token)

  if (userError || !user) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  }

  try {
    for (const table of USER_TABLES) {
      const { error } = await supabase.from(table).delete().eq('user_id', user.id)
      if (error) throw error
    }

    const { error: profileError } = await supabase
      .from('profiles')
      .delete()
      .eq('id', user.id)
    if (profileError) throw profileError

    await removeUserFiles(supabase, user.id)

    const { error: deleteError } = await supabase.auth.admin.deleteUser(user.id)
    if (deleteError) throw deleteError

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error(`Erro ao excluir a conta ${user.id}:`, error)
    return NextResponse.json(
      { error: 'Não foi possível excluir a conta' },
      { status: 500 }
    )
  }
}
