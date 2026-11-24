import { NextResponse } from 'next/server'
import { createRouteClient } from '@/lib/supabase/server'
import { getSafeNextPath, RESET_PASSWORD_PATH } from '@/lib/auth'

// Retorno do login com Google: troca o código pela sessão
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = getSafeNextPath(searchParams.get('next'))

  if (code) {
    const supabase = await createRouteClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  if (next === RESET_PASSWORD_PATH) {
    return NextResponse.redirect(`${origin}${RESET_PASSWORD_PATH}`)
  }

  return NextResponse.redirect(`${origin}/auth/login?error=auth-code-error`)
}
