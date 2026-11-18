'use client'

import { useEffect, useState } from 'react'
import { AlertTriangle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

// Palavra que a pessoa digita para confirmar, evitando exclusão por engano
const CONFIRM_WORD = 'EXCLUIR'

interface Props {
  isDeleting: boolean
  onCloseAction: () => void
  onConfirmAction: () => void
}

export function DeleteAccountModal({
  isDeleting,
  onCloseAction,
  onConfirmAction
}: Props) {
  const [typed, setTyped] = useState('')
  const canDelete = typed.trim().toUpperCase() === CONFIRM_WORD && !isDeleting

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isDeleting) onCloseAction()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isDeleting, onCloseAction])

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center p-4 glass-overlay animate-in fade-in duration-300"
      onClick={isDeleting ? undefined : onCloseAction}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-account-title"
        aria-describedby="delete-account-description"
        className="bg-white rounded-[32px] w-full max-w-xs p-6 shadow-2xl border border-white/60 text-center relative ring-1 ring-black/5"
        onClick={event => event.stopPropagation()}
      >
        <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3 ring-1 bg-red-50 ring-red-100">
          <AlertTriangle className="w-6 h-6 text-red-500" />
        </div>

        <h3
          id="delete-account-title"
          className="text-xl font-bold text-[#3a6b4d] font-poppins mb-1"
        >
          Excluir sua conta?
        </h3>

        <p
          id="delete-account-description"
          className="text-gray-500 text-xs mb-4 px-1 leading-relaxed"
        >
          Todos os seus produtos, rotinas, procedimentos, fotos e preferências
          serão apagados para sempre. Essa ação não pode ser desfeita.
        </p>

        <label className="block text-left text-xs font-medium text-gray-600 mb-1.5">
          Digite <b className="text-gray-800">{CONFIRM_WORD}</b> para confirmar
        </label>
        <Input
          value={typed}
          onChange={event => setTyped(event.target.value)}
          autoComplete="off"
          autoCapitalize="characters"
          disabled={isDeleting}
          className="h-11 rounded-2xl mb-5 text-center tracking-[0.2em]"
        />

        <div className="flex gap-3">
          <Button
            variant="glass"
            onClick={onCloseAction}
            disabled={isDeleting}
            className="flex-1 h-10 text-xs"
          >
            Cancelar
          </Button>
          <Button
            onClick={onConfirmAction}
            disabled={!canDelete}
            className="flex-1 rounded-full text-white h-10 text-xs font-semibold border border-white/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.4),0_8px_20px_rgba(0,0,0,0.12)] active:scale-[0.98] bg-red-500 hover:bg-red-600"
          >
            {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Excluir'}
          </Button>
        </div>
      </div>
    </div>
  )
}
