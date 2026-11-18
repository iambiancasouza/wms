import { createClient } from '@/lib/supabase/client'

// Pede ao servidor a exclusão da conta e de todos os dados; depois encerra a
// sessão neste aparelho
export async function deleteAccount() {
  const supabase = createClient()
  const {
    data: { session }
  } = await supabase.auth.getSession()

  if (!session) throw new Error('Sessão expirada. Entre novamente.')

  const response = await fetch('/api/account', {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${session.access_token}` }
  })

  if (!response.ok) throw new Error('Não foi possível excluir a conta')

  // A conta já não existe no servidor; só limpa a sessão local
  await supabase.auth.signOut({ scope: 'local' })
}
