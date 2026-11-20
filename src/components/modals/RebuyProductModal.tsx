'use client'

import { useEffect } from 'react'
import { Loader2, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface Props {
  productName: string
  isSaving: boolean
  onCloseAction: () => void
  onConfirmAction: () => void
}

export function RebuyProductModal({
  productName,
  isSaving,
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
        role="dialog"
        aria-modal="true"
        aria-labelledby="rebuy-product-title"
        className="bg-white rounded-[32px] w-full max-w-xs p-6 shadow-2xl border border-white/60 text-center relative ring-1 ring-black/5"
        onClick={event => event.stopPropagation()}
      >
        <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3 ring-1 bg-[#5f8c73]/10 ring-[#5f8c73]/20">
          <RotateCcw className="w-6 h-6 text-[#3a6b4d]" />
        </div>

        <h3
          id="rebuy-product-title"
          className="text-xl font-bold text-[#3a6b4d] font-poppins mb-1"
        >
          Comprou de novo?
        </h3>

        <p className="text-gray-500 text-xs mb-5 px-2 leading-relaxed">
          <span className="font-semibold text-gray-600">{productName}</span>{' '}
          volta para a sua coleção como um frasco novo, fechado. Depois é só
          editar o preço e a validade.
        </p>

        <div className="flex gap-3">
          <Button variant="glass" onClick={onCloseAction} className="flex-1 h-10 text-xs">
            Cancelar
          </Button>
          <Button
            variant="primary"
            onClick={onConfirmAction}
            disabled={isSaving}
            className="flex-1 h-10 text-xs"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Adicionar'}
          </Button>
        </div>
      </div>
    </div>
  )
}
