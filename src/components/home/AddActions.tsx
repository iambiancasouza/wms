'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { ScanLine, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CtaSheen, HOME_CTA_CLASS } from '@/components/home/cta'

const MotionLink = motion.create(Link)

const ACTIONS: { href: string; label: string; fromX: number; icon?: LucideIcon }[] = [
  // Produto abre o scanner; de lá dá para cadastrar sem código
  { href: '/collection/scan', label: 'Produto', fromX: 36, icon: ScanLine },
  { href: '/collection/newProcedure', label: 'Procedimento', fromX: -36 }
]

const AUTO_CLOSE_MS = 8500

const EASE_OUT = [0.22, 1, 0.36, 1] as const

const GLASS_PILL = cn(
  'w-full px-3 inline-flex items-center justify-center whitespace-nowrap rounded-full',
  'text-[14px] md:text-[15px] normal-case tracking-normal font-semibold text-[#3a6b4d]',
  'border-2 border-white/80 backdrop-blur-[6px] backdrop-saturate-[180%]',
  'bg-[radial-gradient(ellipse_at_center,rgba(142,197,160,0.12)_0%,rgba(255,255,255,0.32)_75%)]',
  'shadow-[inset_0_1px_1px_#ffffff,inset_0_-1px_1px_rgba(142,197,160,0.25),0_8px_24px_rgba(58,107,77,0.12)]',
  'transition-colors hover:bg-white/40',
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8ec5a0]'
)

interface Props {
  sizeClassName: string
}

// Os dois estados ocupam a mesma célula, um sobre o outro, para a troca não
// mexer na altura. A animação fica no próprio elemento de vidro (opacidade num
// pai quebra o desfoque no Safari) e sem transição CSS em transform/opacidade,
// que brigaria com a do framer-motion e faria piscar
export function AddActions({ sizeClassName }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen) return

    const handlePointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false)
    }
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false)
    }

    const timer = window.setTimeout(() => setIsOpen(false), AUTO_CLOSE_MS)
    document.addEventListener('pointerdown', handlePointer)
    window.addEventListener('keydown', handleKey)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('pointerdown', handlePointer)
      window.removeEventListener('keydown', handleKey)
    }
  }, [isOpen])

  return (
    <div
      ref={rootRef}
      className="grid w-full sm:w-auto"
    >
      <AnimatePresence initial={false}>
        {isOpen && (
          <div key="actions" className="[grid-area:1/1] grid grid-cols-2 gap-2">
            {ACTIONS.map(({ href, label, fromX, icon: Icon }) => (
              <MotionLink
                key={href}
                href={href}
                initial={{ opacity: 0, x: fromX, scale: 0.92 }}
                animate={{
                  opacity: 1,
                  x: 0,
                  scale: 1,
                  transition: { duration: 0.4, ease: EASE_OUT, delay: 0.08 }
                }}
                exit={{
                  opacity: 0,
                  x: fromX,
                  scale: 0.92,
                  transition: { duration: 0.22, ease: 'easeIn' }
                }}
                whileTap={{ scale: 0.97 }}
                className={cn(sizeClassName, GLASS_PILL, 'gap-1.5')}
              >
                {Icon && <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />}
                {label}
              </MotionLink>
            ))}
          </div>
        )}

        {!isOpen && (
          <motion.button
            key="add"
            type="button"
            onClick={() => setIsOpen(true)}
            aria-expanded={false}
            initial={{ opacity: 0, scaleX: 0.88 }}
            animate={{
              opacity: 1,
              scaleX: 1,
              transition: { duration: 0.36, ease: EASE_OUT, delay: 0.1 }
            }}
            exit={{
              opacity: 0,
              scaleX: 0.88,
              transition: { duration: 0.2, ease: 'easeIn' }
            }}
            whileTap={{ scale: 0.98 }}
            className={cn(
              HOME_CTA_CLASS,
              sizeClassName,
              '[grid-area:1/1] w-full sm:w-auto',
              // O framer-motion cuida de transform e opacidade
              'transition-[box-shadow,filter] hover:translate-y-0 active:scale-100'
            )}
          >
            <CtaSheen />
            Adicionar
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}
