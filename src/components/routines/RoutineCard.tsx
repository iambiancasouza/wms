'use client'

import { useState } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion } from 'framer-motion'
import { Sun, Moon, RefreshCcw, NotebookPen, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { GLASS_SURFACE } from '@/components/profile/glass'
import { Product, Routine } from '@/types/db'
import { parseRoutineProducts } from '@/lib/routine'

interface RoutineCardProps {
  routine: Routine
  onRepeatAction?: (routine: Routine) => void
  canRepeat?: boolean
}

function ProductAvatar({ product, size }: { product: Product; size: number }) {
  return (
    <div
      className="relative shrink-0 rounded-full bg-[#8ec5a0] border-2 border-white flex items-center justify-center shadow-sm overflow-hidden"
      style={{ width: size, height: size }}
    >
      {product.image_url ? (
        <Image
          src={product.image_url}
          alt={product.name || 'Produto'}
          fill
          sizes={`${size}px`}
          className="object-cover"
        />
      ) : (
        <span className="text-white font-medium text-xs">
          {product.name ? product.name.charAt(0).toUpperCase() : '?'}
        </span>
      )}
    </div>
  )
}

export function RoutineCard({ routine, onRepeatAction, canRepeat = true }: RoutineCardProps) {
  const [expanded, setExpanded] = useState(false)
  const isMorning = routine.period === 'diurna'
  const productsList = parseRoutineProducts(routine.products)
  const notes = typeof routine.notes === 'string' ? routine.notes.trim() : ''
  const hasDetails = productsList.length > 0 || Boolean(notes)
  const toggleExpanded = () => setExpanded(prev => !prev)

  return (
    <div
      className={cn(
        'w-full rounded-[24px]',
        // Mesmo fundo de vidro dos cards de Perfil e Produtos terminados
        GLASS_SURFACE,
        'bg-[radial-gradient(ellipse_at_center,rgba(142,197,160,0.1)_0%,rgba(255,255,255,0.9)_70%)]'
      )}
    >
      <div className="flex items-center justify-between gap-2 px-4 pt-4">
        <div className="flex items-center gap-2 min-w-0">
          {isMorning ? (
            <Sun className="w-5 h-5 shrink-0 text-[#eab308] fill-[#eab308]/20" />
          ) : (
            <Moon className="w-5 h-5 shrink-0 text-[#6366f1] fill-[#6366f1]/20" />
          )}
          <h3 className="text-[#2f5e42] font-semibold text-sm">
            {isMorning ? 'Rotina da manhã' : 'Rotina da noite'}
          </h3>
          {productsList.length > 0 && (
            <span className="text-[11px] text-[#3a6b4d]/60 font-medium whitespace-nowrap">
              · {productsList.length} {productsList.length === 1 ? 'produto' : 'produtos'}
            </span>
          )}
        </div>

        {canRepeat && onRepeatAction && (
          <button
            onClick={() => onRepeatAction(routine)}
            aria-label="Repetir esta rotina hoje"
            title="Repetir esta rotina hoje"
            className="shrink-0 p-2 rounded-full text-[#3a6b4d]/70 hover:text-[#3a6b4d] hover:bg-[#3a6b4d]/10 transition-colors active:scale-95"
          >
            <RefreshCcw className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="px-4 pb-4 pt-3">
        {!expanded && (
          <div className="flex items-center justify-between gap-2">
            {productsList.length > 0 ? (
              <div className="flex-1 min-w-0 flex gap-0.5 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-[#3a6b4d]/20 scrollbar-track-transparent snap-x">
                {productsList.map((prod, index) => (
                  <div key={prod.id || index} className="snap-start shrink-0" title={prod.name}>
                    <ProductAvatar product={prod} size={48} />
                  </div>
                ))}
              </div>
            ) : (
              <span className="flex-1 text-xs text-[#3a6b4d]/50 italic pl-1">
                Nenhum produto registrado
              </span>
            )}

            {hasDetails && (
              <button
                type="button"
                onClick={toggleExpanded}
                aria-expanded={false}
                aria-label="Ver detalhes da rotina"
                className="shrink-0 flex items-center gap-1 p-2 -mr-2 rounded-full text-[#3a6b4d]/50 hover:text-[#3a6b4d] hover:bg-[#3a6b4d]/10 transition-colors active:scale-95"
              >
                {notes && <NotebookPen className="w-3.5 h-3.5" />}
                <ChevronDown className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="overflow-hidden"
            >
              {productsList.length > 0 && (
                <ul className="flex flex-col gap-2">
                  {productsList.map((prod, index) => (
                    <li key={prod.id || index} className="flex items-center gap-3 min-w-0">
                      <ProductAvatar product={prod} size={36} />
                      <div className="min-w-0 leading-tight">
                        <p className="text-sm text-[#1e3c2c] font-medium truncate">
                          {prod.name || 'Produto'}
                        </p>
                        {prod.brand && (
                          <p className="text-[11px] text-[#3a6b4d]/60 truncate">{prod.brand}</p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {notes && (
                <div className="mt-3 flex gap-2 rounded-xl bg-[#3a6b4d]/5 px-3 py-2.5 text-xs text-[#2f5e42] leading-relaxed">
                  <NotebookPen className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#3a6b4d]/60" />
                  <p className="whitespace-pre-wrap">{notes}</p>
                </div>
              )}

              <div className="flex justify-center mt-2">
                <button
                  type="button"
                  onClick={toggleExpanded}
                  aria-expanded={true}
                  aria-label="Ocultar detalhes da rotina"
                  className="p-2 rounded-full text-[#3a6b4d]/50 hover:text-[#3a6b4d] hover:bg-[#3a6b4d]/10 transition-colors active:scale-95"
                >
                  <ChevronDown className="w-4 h-4 rotate-180" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
