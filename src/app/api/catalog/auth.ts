import type { NextRequest } from 'next/server'
import type { AdminClient } from '@/lib/supabase/admin'

// Usuário dono do token da sessão (Authorization: Bearer ...), ou null. O
// catálogo só atende quem está logado, para as cotas gratuitas das APIs
// externas não ficarem abertas a qualquer um
export async function getRequestUser(supabase: AdminClient, request: NextRequest) {
  const token = request.headers
    .get('authorization')
    ?.replace(/^Bearer\s+/i, '')
  if (!token) return null

  const {
    data: { user },
    error
  } = await supabase.auth.getUser(token)

  return error ? null : user
}
