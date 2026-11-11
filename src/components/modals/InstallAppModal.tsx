'use client'

import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { ReactNode } from 'react'
import {
  Download,
  EllipsisVertical,
  Share,
  SquarePlus,
  TextAlignStart,
  X
} from 'lucide-react'
import { StaticLeaves } from '@/components/layout/staticLeaves'
import { InstallMode } from '@/types/pwa'

const iconClassName = 'inline w-4 h-4 -mt-1 text-[#3a6b4d]'

const manualInstallSteps: Record<
  Exclude<InstallMode, 'native'>,
  { steps: ReactNode[]; hint: ReactNode }
> = {
  ios: {
    steps: [
      <>
        Toque no menu <TextAlignStart className={iconClassName} /> ao lado do
        endereço do site
      </>,
      <>
        Toque em <Share className={iconClassName} /> <b>Compartilhar</b>
      </>,
      <>
        Escolha <SquarePlus className={iconClassName} />{' '}
        <b>Adicionar à Tela de Início</b>
      </>
    ],
    hint: (
      <>
        Não encontrou o menu? Em versões anteriores do iOS, o{' '}
        <b>Compartilhar</b> fica direto na barra do navegador.
      </>
    )
  },
  android: {
    steps: [
      <>
        Toque no menu <EllipsisVertical className={iconClassName} /> no canto
        do navegador
      </>,
      <>
        Escolha <Download className={iconClassName} /> <b>Instalar app</b> ou{' '}
        <b>Adicionar à tela inicial</b>
      </>,
      <>
        Confirme em <b>Instalar</b>
      </>
    ],
    hint: (
      <>
        No Chrome o menu fica no canto superior; em outros navegadores pode
        ficar na barra de baixo.
      </>
    )
  }
}

interface Props {
  isOpen: boolean
  installMode: InstallMode | null
  onInstallAction: () => void
  onCloseAction: () => void
}

export default function InstallAppModal({
  isOpen,
  installMode,
  onInstallAction,
  onCloseAction
}: Props) {
  const manualInstall =
    installMode && installMode !== 'native'
      ? manualInstallSteps[installMode]
      : null

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="install-app-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-app-title"
          initial={{ opacity: 0, y: '100%' }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: '100%' }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="fixed inset-0 z-[110] bg-[#f0f5ed] overflow-y-auto no-scrollbar"
        >
          <div className="fixed inset-0 pointer-events-none z-0">
            <StaticLeaves />
          </div>

          <div
            className="relative z-10 w-full min-h-full p-4 md:p-6 flex items-center justify-center"
            style={{
              paddingTop: `calc(${installMode === 'ios' ? '1.5rem' : '1rem'} + env(safe-area-inset-top))`,
              paddingBottom: `calc(${installMode === 'ios' ? '1.5rem' : '1rem'} + env(safe-area-inset-bottom))`
            }}
          >
            <div className="w-full max-w-md mx-auto bg-white/60 backdrop-blur-md border border-white/80 shadow-md rounded-[40px] p-5 pb-8 md:p-8 md:pb-11 flex flex-col relative">
              <button
                onClick={onCloseAction}
                aria-label="Fechar"
                className="absolute top-6 right-6 z-20 p-3 bg-white/70 backdrop-blur-sm rounded-full text-gray-400 border border-white hover:bg-white active:scale-95 transition-all shadow-sm"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex flex-col items-center text-center space-y-4 pt-3">
                <div className="w-20 h-20 rounded-[24px] overflow-hidden border-4 border-white shadow-[0_10px_30px_rgba(58,107,77,0.3)]">
                  <Image
                    src="/icons/icon-192x192.png"
                    alt="Where's My Skincare"
                    width={80}
                    height={80}
                  />
                </div>

                <div className="space-y-2">
                  <h2
                    id="install-app-title"
                    className="text-xl font-semibold text-[#3a6b4d] font-poppins tracking-tight"
                  >
                    Leve o WMS com você
                  </h2>

                  <p className="text-sm text-[#5f8c73] font-medium px-2">
                    Instale o app na sua tela inicial e acesse sua rotina de
                    skincare com um toque.
                  </p>
                </div>

                {manualInstall ? (
                  <>
                    <ol className="w-full space-y-2 text-left">
                      {manualInstall.steps.map((content, index) => (
                        <li
                          key={index}
                          className="flex items-center gap-3 rounded-2xl border-2 border-white/80 bg-white/70 shadow-sm px-4 py-2"
                        >
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3a6b4d]/10 text-xs font-bold text-[#3a6b4d]">
                            {index + 1}
                          </span>
                          <span className="text-sm text-gray-700">
                            {content}
                          </span>
                        </li>
                      ))}
                    </ol>

                    <p className="text-[11px] text-gray-500 px-2">
                      {manualInstall.hint}
                    </p>

                    <div className="w-full pt-4 border-t border-white/50">
                      <button
                        onClick={onCloseAction}
                        className="w-full h-14 bg-white/70 border border-white text-gray-500 hover:bg-white rounded-2xl font-bold text-lg shadow-md transition-all active:scale-95"
                      >
                        Mais tarde
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="w-full flex gap-3 pt-6 border-t border-white/50">
                    <button
                      onClick={onCloseAction}
                      className="flex-1 h-14 bg-white/70 border border-white text-gray-500 hover:bg-white rounded-2xl font-bold text-lg shadow-md transition-all active:scale-95"
                    >
                      Agora não
                    </button>

                    <button
                      onClick={onInstallAction}
                      className="flex-1 h-14 flex items-center justify-center gap-2 bg-[#3a6b4d] hover:bg-[#2a4f3a] text-white rounded-2xl font-bold text-lg shadow-md transition-transform active:scale-95"
                    >
                      <Download className="w-5 h-5" />
                      Instalar
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
