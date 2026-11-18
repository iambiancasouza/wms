'use client'

import { useEffect, type ComponentType } from 'react'
import { Check, X } from 'lucide-react'

export interface FilterOption {
  id: string
  label: string
  icon: ComponentType<{ className?: string }>
}

interface Props {
  isOpen: boolean
  title: string
  subtitle: string
  options: FilterOption[]
  currentId: string
  onCloseAction: () => void
  onSelectAction: (id: string) => void
}

export function FilterSheet({
  isOpen,
  title,
  subtitle,
  options,
  currentId,
  onCloseAction,
  onSelectAction
}: Props) {
  useEffect(() => {
    if (!isOpen) return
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
  }, [isOpen, onCloseAction])

  return (
    <>
      <div
        aria-hidden="true"
        className={`fixed inset-0 bg-black/20 backdrop-blur-sm z-[105] transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onCloseAction}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="filter-sheet-title"
        aria-hidden={!isOpen}
        inert={!isOpen}
        className={`fixed inset-x-0 bottom-0 z-[110] max-h-[82vh] flex flex-col bg-white/55 backdrop-blur-2xl backdrop-saturate-150 border-t border-white/80 rounded-t-[26px] pb-[30px] shadow-[0_-10px_40px_rgba(0,0,0,0.1),inset_0_1px_0_rgba(255,255,255,0.9)] transform transition-transform duration-500 ease-out ${
          isOpen ? 'translate-y-0' : 'translate-y-full pointer-events-none'
        }`}
      >
        <span
          aria-hidden="true"
          className="mx-auto mt-3 h-1.5 w-10 shrink-0 rounded-full bg-[#3a6b4d]/15"
        />

        <div className="flex items-start justify-between gap-3 px-6 pt-4 pb-4 shrink-0">
          <div className="flex flex-col gap-0.5">
            <h3
              id="filter-sheet-title"
              className="text-xl font-bold text-[#3a6b4d] font-poppins"
            >
              {title}
            </h3>
            <p className="text-xs text-[#3a6b4d]/65">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onCloseAction}
            aria-label="Fechar"
            className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center border border-white/80 bg-white/60 text-[#3a6b4d]/70 hover:text-[#3a6b4d] shadow-[inset_0_1px_1px_#ffffff,0_2px_6px_rgba(58,107,77,0.06)] transition-colors"
          >
            <X className="w-[18px] h-[18px]" />
          </button>
        </div>

        <div className="overflow-y-auto custom-scrollbar px-6 pb-1">
          <div className="flex flex-col gap-2">
            {options.map(({ id, label, icon: Icon }) => {
              const isSelected = currentId === id
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onSelectAction(id)}
                  className={`relative min-h-[56px] w-full flex items-center gap-3 rounded-[20px] p-2 pr-4 text-left border transition-all duration-200 active:scale-[0.97] ${
                    isSelected
                      ? 'border-[#5f8c73]/50 bg-white shadow-[0_6px_16px_rgba(58,107,77,0.14),inset_0_1px_0_#ffffff]'
                      : 'border-white/90 bg-white/55 hover:bg-white/80 shadow-[inset_0_1px_1px_#ffffff]'
                  }`}
                >
                  <span
                    className={`shrink-0 w-10 h-10 rounded-[14px] flex items-center justify-center transition-colors ${
                      isSelected
                        ? 'bg-[#5f8c73] text-white shadow-[0_4px_10px_-2px_rgba(58,107,77,0.45)]'
                        : 'bg-[linear-gradient(145deg,rgba(142,197,160,0.3),rgba(255,255,255,0.8))] text-[#3a6b4d] shadow-[inset_0_1px_1px_rgba(255,255,255,0.9)]'
                    }`}
                  >
                    <Icon className="w-[18px] h-[18px]" />
                  </span>
                  <span
                    className={`flex-1 min-w-0 truncate text-sm ${
                      isSelected
                        ? 'font-semibold text-[#2f5a40]'
                        : 'font-medium text-[#3a6b4d]/80'
                    }`}
                  >
                    {label}
                  </span>
                  {isSelected && (
                    <Check
                      aria-hidden="true"
                      className="shrink-0 w-4 h-4 text-[#5f8c73]"
                      strokeWidth={3}
                    />
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </>
  )
}
