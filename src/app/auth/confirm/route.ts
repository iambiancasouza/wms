import { type EmailOtpType } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { createRouteClient } from '@/lib/supabase/server'
import { getSafeNextPath, RESET_PASSWORD_PATH } from '@/lib/auth'

// Links dos e-mails do Supabase. O servidor confere o token do próprio link,
// então funciona em qualquer navegador; o fluxo PKCE (/auth/callback) exige
// abrir o link no mesmo navegador em que ele foi pedido
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const tokenHash = searchParams.get('token_hash')
  const type = searchParams.get('type') as EmailOtpType | null
  const next = getSafeNextPath(searchParams.get('next'))

  if (tokenHash && type) {
    const supabase = await createRouteClient()
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash
    })

    if (!error) {
      return NextResponse.redirect(`${origin}${next}`)
    }

    console.error('Erro ao confirmar link de e-mail:', error.message)
  }

  // Link inválido, expirado ou já usado: na recuperação de senha, a tela de
  // nova senha explica e oferece pedir outro
  if (type === 'recovery' || next === RESET_PASSWORD_PATH) {
    return NextResponse.redirect(`${origin}${RESET_PASSWORD_PATH}`)
  }

  return NextResponse.redirect(`${origin}/auth/login?error=auth-code-error`)
}
