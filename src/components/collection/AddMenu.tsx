'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { Droplets, Plus, Syringe } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const MotionLink = motion.create(Link)

const OPTIONS = [
  {
    id: 'product',
    href: '/collection/newProduct',
    label: 'Produto',
    icon: Droplets
  },
  {
    id: 'procedure',
    href: '/collection/newProcedure',
    label: 'Procedimento',
    icon: Syringe
  }
] as const

const GLASS_PILL =
  'bg-[linear-gradient(160deg,rgba(255,255,255,0.55)_0%,rgba(255,255,255,0.28)_55%,rgba(255,255,255,0.42)_100%)] backdrop-blur-md backdrop-saturate-[180%] border border-white/80 shadow-[0_10px_24px_-10px_rgba(18,32,23,0.3),inset_0_1px_1px_rgba(255,255,255,0.95),inset_0_-1px_1px_rgba(255,255,255,0.45),inset_0_0_10px_rgba(255,255,255,0.35)]'

const PILL_SPRING = { type: 'spring', stiffness: 560, damping: 32, mass: 0.7 } as const

interface Props {
  // Aba aberta: a opção dela vem primeiro e destacada
  current: 'product' | 'procedure'
}

interface Anchor {
  top: number
  right: number
}

// Véu, botão de fechar e pílulas vão direto no <body>. Camada 101: acima do
// cabeçalho (100) e da barra de navegação (90), abaixo de todos os modais (105+)
export function AddMenu({ current }: Props) {
  const [anchor, setAnchor] = useState<Anchor | null>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const isOpen = anchor !== null

  const open = () => {
    const rect = buttonRef.current?.getBoundingClientRect()
    if (!rect) return
    setAnchor({ top: rect.top, right: window.innerWidth - rect.right })
  }

  const close = () => setAnchor(null)

  useEffect(() => {
    if (!isOpen) return
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setAnchor(null)
    }
    // Sem rolagem enquanto aberto, para as pílulas não se desalinharem do botão
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKey)
    window.addEventListener('resize', close)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKey)
      window.removeEventListener('resize', close)
    }
  }, [isOpen])

  const options = [...OPTIONS].sort((a, b) =>
    a.id === current ? -1 : b.id === current ? 1 : 0
  )

  return (
    <>
      <Button
        ref={buttonRef}
        type="button"
        size="icon"
        variant="primary"
        onClick={open}
        aria-label="Adicionar"
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className="shrink-0 w-10 h-10"
      >
        <Plus className="w-5 h-5" />
      </Button>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {anchor && (
              <motion.div key="add-menu-layer" className="fixed inset-0 z-[101]">
                <motion.div
                  aria-hidden="true"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  onClick={close}
                  className="absolute inset-0 bg-[#122017]/10 backdrop-blur-[2px]"
                />

                <div
                  className="absolute"
                  style={{ top: anchor.top, right: anchor.right }}
                >
                  <Button
                    type="button"
                    size="icon"
                    variant="primary"
                    onClick={close}
                    aria-label="Fechar menu de adicionar"
                    className="w-10 h-10"
                  >
                    <motion.span
                      initial={{ rotate: 0 }}
                      animate={{ rotate: 45 }}
                      exit={{ rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 26 }}
                      className="flex"
                    >
                      <Plus className="w-5 h-5" />
                    </motion.span>
                  </Button>

                  <div
                    role="menu"
                    className="absolute right-0 top-[52px] flex flex-col items-end gap-2"
                  >
                    {options.map(({ id, href, label, icon: Icon }, index) => {
                      // A animação fica na própria pílula: opacidade num pai
                      // apagaria o desfoque do vidro no Safari
                      const fromY = -(52 + index * 56)
                      return (
                        <MotionLink
                          key={id}
                          href={href}
                          role="menuitem"
                          prefetch={false}
                          onClick={close}
                          initial={{ opacity: 0, y: fromY, scale: 0.5 }}
                          animate={{
                            opacity: 1,
                            y: 0,
                            scale: 1,
                            transition: { ...PILL_SPRING, delay: index * 0.03 }
                          }}
                          exit={{
                            opacity: 0,
                            y: fromY,
                            scale: 0.5,
                            transition: { duration: 0.14, ease: 'easeIn' }
                          }}
                          whileTap={{ scale: 0.97 }}
                          style={{ transformOrigin: 'right center' }}
                          className={cn(
                            'h-12 flex items-center gap-2.5 rounded-full pl-1.5 pr-5 whitespace-nowrap',
                            GLASS_PILL
                          )}
                        >
                          <span className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-[#3a6b4d] bg-[linear-gradient(145deg,rgba(255,255,255,0.75),rgba(240,245,237,0.45))] border border-white/80 shadow-[inset_0_1px_1px_#ffffff,0_2px_6px_rgba(58,107,77,0.08)]">
                            <Icon className="w-[17px] h-[17px]" />
                          </span>
                          <span className="text-sm font-semibold text-[#2f5a40]">
                            {label}
                          </span>
                        </MotionLink>
                      )
                    })}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  )
}
