import { useEffect } from 'react'
import { AlertTriangle, Package } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Product } from '@/types/db'

export function DeleteConfirmModal({
  product,
  onClose,
  onConfirm
}: {
  product: Product
  onClose: () => void
  onConfirm: () => void
}) {


  const quantity = product.quantity ?? 1
  const isConsumption = quantity > 1


  useEffect(() => {

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }

    if (typeof document !== 'undefined') {
      document.body.style.overflow = 'hidden'
    }

    window.addEventListener('keydown', handleKey)

    return () => {
      if (typeof document !== 'undefined') {
        document.body.style.overflow = 'unset'
      }
      window.removeEventListener('keydown', handleKey)
    }

  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center p-4 glass-overlay animate-in fade-in duration-300"
      onClick={onClose}
    >

      <div
        className="bg-white rounded-[32px] w-full max-w-xs p-6 shadow-2xl border border-white/60 text-center relative ring-1 ring-black/5"
        onClick={(e) => e.stopPropagation()}
      >

        <div
          className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3 ring-1 ${
            isConsumption
              ? 'bg-orange-50 ring-orange-100'
              : 'bg-red-50 ring-red-100'
          }`}
        >

          {isConsumption ? (
            <Package className="w-6 h-6 text-orange-500" />
          ) : (
            <AlertTriangle className="w-6 h-6 text-red-500" />
          )}

        </div>

        <h3 className="text-xl font-bold text-[#3a6b4d] font-poppins mb-1">
          {isConsumption ? 'Consumir 1 Unidade?' : 'Finalizar Produto?'}
        </h3>

        <p className="text-gray-500 text-xs mb-5 px-2 leading-relaxed">
          {isConsumption
            ? 'Isso moverá 1 unidade para o histórico e resetará o status para "Fechado" (novo frasco).'
            : 'O produto será movido para sua lista de terminados.'}
        </p>

        <div className="flex gap-3">

          <Button
            variant="glass"
            onClick={onClose}
            className="flex-1 h-10 text-xs"
          >
            Cancelar
          </Button>

          <Button
            onClick={onConfirm}
            className={`flex-1 rounded-full text-white h-10 text-xs font-semibold border border-white/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.4),0_8px_20px_rgba(0,0,0,0.12)] active:scale-[0.98] ${
              isConsumption
                ? 'bg-orange-500 hover:bg-orange-600'
                : 'bg-red-500 hover:bg-red-600'
            }`}
          >
            {isConsumption ? 'Confirmar' : 'Finalizar'}
          </Button>

        </div>

      </div>

    </div>
  )
}
