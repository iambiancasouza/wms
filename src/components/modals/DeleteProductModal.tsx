'use client'

import { useEffect } from 'react'
import { AlertTriangle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface Props {
  productName: string
  isDeleting: boolean
  onCloseAction: () => void
  onConfirmAction: () => void
}

export function DeleteProductModal({
  productName,
  isDeleting,
  onCloseAction,
  onConfirmAction
}: Props) {
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseAction()
    }
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', handleKey)
    }
  }, [onCloseAction])

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center p-4 glass-overlay animate-in fade-in duration-300"
      onClick={onCloseAction}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-product-title"
        className="bg-white rounded-[32px] w-full max-w-xs p-6 shadow-2xl border border-white/60 text-center relative ring-1 ring-black/5"
        onClick={event => event.stopPropagation()}
      >
        <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3 ring-1 bg-red-50 ring-red-100">
          <AlertTriangle className="w-6 h-6 text-red-500" />
        </div>

        <h3
          id="delete-product-title"
          className="text-xl font-bold text-[#3a6b4d] font-poppins mb-1"
        >
          Excluir cadastro?
        </h3>

        <p className="text-gray-500 text-xs mb-5 px-2 leading-relaxed">
          <span className="font-semibold text-gray-600">{productName}</span> será
          apagado da coleção e não vai para os terminados. Use quando cadastrou
          por engano.
        </p>

        <div className="flex gap-3">
          <Button variant="glass" onClick={onCloseAction} className="flex-1 h-10 text-xs">
            Cancelar
          </Button>
          <Button
            onClick={onConfirmAction}
            disabled={isDeleting}
            className="flex-1 rounded-full text-white h-10 text-xs font-semibold border border-white/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.4),0_8px_20px_rgba(0,0,0,0.12)] active:scale-[0.98] bg-red-500 hover:bg-red-600"
          >
            {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Excluir'}
          </Button>
        </div>
      </div>
    </div>
  )
}
