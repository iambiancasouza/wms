'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Props {
  label: string
  options: string[]
  selected: string[]
  placeholder?: string
  formatOptionAction?: (option: string) => string
  onChangeAction: (selected: string[]) => void
}

// Campo com o visual de um select que, ao ser tocado, mostra as opções para marcar várias
export function MultiSelect({
  label,
  options,
  selected,
  placeholder = 'Selecione',
  formatOptionAction = option => option,
  onChangeAction
}: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const id = useId()
  const listId = `${id}-options`

  useEffect(() => {
    if (!isOpen) return
    const handlePointer = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setIsOpen(false)
    }
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false)
    }
    document.addEventListener('pointerdown', handlePointer)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('pointerdown', handlePointer)
      document.removeEventListener('keydown', handleKey)
    }
  }, [isOpen])

  const toggle = (option: string) => {
    onChangeAction(
      selected.includes(option)
        ? selected.filter(item => item !== option)
        : [...selected, option]
    )
  }

  const summary = selected.map(formatOptionAction).join(', ')

  return (
    <div ref={containerRef} className="space-y-1">
      <span
        id={`${id}-label`}
        className="block text-[#3a6b4d] text-xs font-semibold uppercase tracking-wider pl-1"
      >
        {label}
      </span>

      <button
        type="button"
        aria-labelledby={`${id}-label`}
        aria-expanded={isOpen}
        aria-controls={listId}
        onClick={() => setIsOpen(current => !current)}
        className={cn(
          'flex h-12 w-full items-center gap-2 rounded-2xl border-2 border-white/80 bg-[radial-gradient(ellipse_at_center,rgba(142,197,160,0.14)_0%,rgba(255,255,255,0.55)_75%)] backdrop-blur-lg backdrop-saturate-150 px-3.5 text-left text-sm outline-none shadow-[inset_0_1px_1px_#ffffff,inset_0_-1px_1px_rgba(142,197,160,0.2),0_4px_14px_rgba(58,107,77,0.08)] transition-all focus-visible:ring-2 focus-visible:ring-[#3a6b4d]/40',
          isOpen && 'border-[#8ec5a0]/70 shadow-[inset_0_1px_1px_#ffffff,0_6px_18px_rgba(58,107,77,0.14)]'
        )}
      >
        <span
          className={cn(
            'flex-1 truncate',
            summary ? 'text-gray-600' : 'text-gray-400'
          )}
        >
          {summary || placeholder}
        </span>
        {selected.length > 1 && (
          <span className="shrink-0 rounded-full bg-[#3a6b4d]/10 px-2 py-0.5 text-[11px] font-semibold text-[#3a6b4d]">
            {selected.length}
          </span>
        )}
        <ChevronDown
          className={cn(
            'w-4 h-4 shrink-0 text-gray-400 transition-transform duration-200',
            isOpen && 'rotate-180'
          )}
        />
      </button>

      {isOpen && (
        <div
          id={listId}
          role="group"
          aria-labelledby={`${id}-label`}
          className="mt-2 max-h-60 overflow-y-auto custom-scrollbar rounded-[20px] border-2 border-white/80 bg-[radial-gradient(ellipse_at_top,rgba(142,197,160,0.18)_0%,rgba(255,255,255,0.5)_70%)] backdrop-blur-xl backdrop-saturate-150 p-1.5 shadow-[inset_0_1px_1px_#ffffff,0_12px_32px_rgba(58,107,77,0.14)] animate-in fade-in slide-in-from-top-1 duration-200"
        >
          {options.map(option => {
            const isSelected = selected.includes(option)
            return (
              <label
                key={option}
                className={cn(
                  'flex min-h-11 cursor-pointer items-center gap-3 rounded-[14px] px-3 text-sm transition-all',
                  isSelected
                    ? 'bg-white/70 text-[#3a6b4d] font-semibold shadow-[inset_0_1px_1px_#ffffff,0_2px_8px_rgba(58,107,77,0.08)]'
                    : 'text-gray-600 hover:bg-white/45'
                )}
              >
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => toggle(option)}
                  className="peer sr-only"
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    'flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[#3a6b4d]',
                    isSelected
                      ? 'border-[#5f8c73] bg-[#5f8c73] text-white'
                      : 'border-[#3a6b4d]/20 bg-white/60'
                  )}
                >
                  {isSelected && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                </span>
                {formatOptionAction(option)}
              </label>
            )
          })}
        </div>
      )}
    </div>
  )
}
