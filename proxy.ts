import { type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/proxy'

export async function proxy(request: NextRequest) {
  return await updateSession(request)
}

export const config = {
  matcher: [
    '/collection/:path*',
    '/favorites/:path*',
    '/routines/:path*',
    '/profile/:path*'
  ]
}
