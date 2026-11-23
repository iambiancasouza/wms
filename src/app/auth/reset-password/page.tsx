'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { showToast } from '@/providers/ToasterProvider'
import { useAuth } from '@/providers/UserAuthProvider'
import { StaticLeaves } from '@/components/layout/staticLeaves'
import { AUTH_CARD_CLASS, AUTH_INPUT_CLASS } from '@/components/auth/authStyles'
import { MIN_PASSWORD_LENGTH } from '@/lib/auth'

export default function ResetPasswordPage() {
  const router = useRouter()
  const { user, isLoading: isAuthLoading, supabase } = useAuth()

  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (password !== confirmation) {
      showToast.error('As senhas não são iguais')
      return
    }

    setIsSaving(true)
    try {
      const { error } = await supabase.auth.updateUser({ password })
      if (error) throw error

      showToast.success('Senha alterada!')
      router.replace('/')
    } catch (error) {
      console.error('Erro ao trocar a senha:', error)
      // Mesma senha de antes, senha fraca etc.: o Supabase explica o motivo
      showToast.error(
        error instanceof Error && error.message
          ? error.message
          : 'Não foi possível alterar a senha.'
      )
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-[#f0f5ed]">
      <StaticLeaves />

      <div className="relative z-10 h-full overflow-y-auto">
        <div className="min-h-full flex flex-col items-center justify-center px-4 pt-6 pb-28">
          <div className={AUTH_CARD_CLASS}>
            <div className="text-center mb-6">
              <h1 className="text-2xl font-bold text-[#3a6b4d] font-poppins pt-1">
                Nova senha
              </h1>
              <p className="text-sm text-gray-500 font-normal mt-1">
                Escolha uma senha para entrar no app.
              </p>
            </div>

            {isAuthLoading ? (
              <div className="flex justify-center py-6">
                <Loader2 className="w-6 h-6 animate-spin text-[#3a6b4d]" />
              </div>
            ) : !user ? (
              // Sem sessão: o link expirou, já foi usado ou a página foi aberta direto
              <div className="flex flex-col items-center text-center gap-4">
                <p className="text-sm text-gray-600 leading-relaxed">
                  Este link expirou ou já foi usado. Peça um novo para trocar sua senha.
                </p>
                <Link
                  href="/auth/forgot-password"
                  className="font-bold text-sm text-[#3a6b4d] hover:underline"
                >
                  Pedir novo link
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-[#3a6b4d] text-xs font-bold uppercase tracking-wider ml-1">
                    Nova senha
                  </Label>
                  <div className="relative">
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Crie uma senha segura"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className={`${AUTH_INPUT_CLASS} pr-12`}
                      autoComplete="new-password"
                      minLength={MIN_PASSWORD_LENGTH}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-[#3a6b4d] transition-colors outline-none"
                      tabIndex={-1}
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-[#3a6b4d] text-xs font-bold uppercase tracking-wider ml-1">
                    Confirmar senha
                  </Label>
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Repita a nova senha"
                    value={confirmation}
                    onChange={e => setConfirmation(e.target.value)}
                    className={AUTH_INPUT_CLASS}
                    autoComplete="new-password"
                    minLength={MIN_PASSWORD_LENGTH}
                    required
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  className="w-full h-12 mt-2 text-base"
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    'Salvar nova senha'
                  )}
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
