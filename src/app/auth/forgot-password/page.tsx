'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Loader2, MailCheck } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { showToast } from '@/providers/ToasterProvider'
import { StaticLeaves } from '@/components/layout/staticLeaves'
import { AUTH_CARD_CLASS, AUTH_INPUT_CLASS } from '@/components/auth/authStyles'
import { RESET_PASSWORD_PATH } from '@/lib/auth'

export default function ForgotPasswordPage() {
  const supabase = createClient()
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      // Só usado se o modelo de e-mail do Supabase ainda tiver o link padrão;
      // o modelo atual aponta para /auth/confirm
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${location.origin}/auth/callback?next=${RESET_PASSWORD_PATH}`
      })
      if (error) throw error

      setSentTo(email.trim())
    } catch (error) {
      console.error('Erro ao enviar e-mail de recuperação:', error)
      showToast.error('Não foi possível enviar o e-mail. Tente de novo em alguns minutos.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-[#f0f5ed]">
      <StaticLeaves />

      <div className="relative z-10 h-full overflow-y-auto">
        <div className="min-h-full flex flex-col items-center justify-center px-4 pt-6 pb-28">
          <div className={AUTH_CARD_CLASS}>
            <div className="relative w-full mb-6 flex flex-col items-center">
              <Link
                href="/auth/login"
                className="absolute left-0 top-0 p-2 rounded-full transition-colors text-gray-500 hover:text-[#3a6b4d] bg-white/30 hover:bg-white/50 backdrop-blur-md"
                title="Voltar para o login"
              >
                <ArrowLeft className="w-5 h-5" />
              </Link>

              <div className="text-center px-10">
                <h1 className="text-2xl font-bold text-[#3a6b4d] font-poppins pt-1">
                  Recuperar senha
                </h1>
                <p className="text-sm text-gray-500 font-normal mt-1">
                  Enviaremos um link para você criar uma nova senha.
                </p>
              </div>
            </div>

            {sentTo ? (
              <div className="flex flex-col items-center text-center gap-3">
                <span className="w-14 h-14 rounded-full bg-[#3a6b4d]/10 text-[#3a6b4d] flex items-center justify-center">
                  <MailCheck className="w-7 h-7" />
                </span>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Se existir uma conta com <b className="text-gray-800">{sentTo}</b>, o
                  link chega em instantes. Confira também a caixa de spam.
                </p>
                <button
                  type="button"
                  onClick={() => setSentTo(null)}
                  className="text-xs font-semibold text-[#5f8c73] hover:underline"
                >
                  Usar outro e-mail
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-[#3a6b4d] text-xs font-bold uppercase tracking-wider ml-1">
                    Email
                  </Label>
                  <Input
                    type="email"
                    placeholder="seu@email.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className={AUTH_INPUT_CLASS}
                    autoComplete="email"
                    required
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  className="w-full h-12 mt-2 text-base"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    'Enviar link'
                  )}
                </Button>
              </form>
            )}

            <div className="mt-8 text-center text-sm">
              <p className="text-gray-500 font-medium">
                Lembrou a senha?{' '}
                <Link
                  href="/auth/login"
                  className="font-bold text-[#3a6b4d] hover:underline transition-all"
                >
                  Fazer login
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
