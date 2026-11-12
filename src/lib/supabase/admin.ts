import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { Database } from '@/types/database.types'

// Cliente com a secret key (sb_secret_...): ignora o RLS e enxerga os dados de
// todos os usuários. Usar SOMENTE em código de servidor, nunca no navegador.
export function createAdminClient() {
  const secretKey = process.env.SUPABASE_SECRET_KEY

  if (!secretKey) {
    throw new Error('SUPABASE_SECRET_KEY não configurada')
  }

  return createSupabaseClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    secretKey,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false
      }
    }
  )
}

export type AdminClient = ReturnType<typeof createAdminClient>
