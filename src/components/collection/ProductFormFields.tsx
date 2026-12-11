'use client'

import Image from 'next/image'
import { Camera, Moon, Sun, Upload, type LucideIcon } from 'lucide-react'
import { Label } from '@/components/ui/label'
import { GLASS_CHIP } from '@/components/profile/glass'
import { cn } from '@/lib/utils'

// Peças do cadastro de produto, usadas no formulário completo e na tela de
// resultado do scanner para as duas terem a mesma cara

export type UsageFrequency = 'am' | 'pm' | 'both'
export type ProductStatus = 'closed' | 'open'

export const FIELD_CLASS =
  'rounded-xl border-gray-200 bg-gray-50/50 h-11 text-sm w-full focus-visible:ring-[#3a6b4d]'
export const SELECT_CLASS =
  'flex h-12 w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3 py-2 text-sm focus:ring-2 focus:ring-[#3a6b4d] outline-none appearance-none text-gray-600'
export const FORM_CARD_CLASS =
  'bg-white/80 backdrop-blur-md rounded-3xl p-6 shadow-lg border border-white/60 relative z-10'

interface FieldLabelProps {
  children: React.ReactNode
  htmlFor?: string
}

export function FieldLabel({ children, htmlFor }: FieldLabelProps) {
  return (
    <Label
      htmlFor={htmlFor}
      className="block text-[#3a6b4d] text-xs font-semibold uppercase tracking-wider pl-1"
    >
      {children}
    </Label>
  )
}

const USAGE_OPTIONS: { id: UsageFrequency; label: string; icon: LucideIcon | null }[] = [
  { id: 'am', label: 'Manhã', icon: Sun },
  { id: 'both', label: 'Ambos', icon: null },
  { id: 'pm', label: 'Noite', icon: Moon }
]

interface UsagePickerProps {
  value: UsageFrequency
  onChangeAction: (value: UsageFrequency) => void
}

// Manhã / ambos / noite, com a bolha de vidro deslizando até a opção escolhida
export function UsagePicker({ value, onChangeAction }: UsagePickerProps) {
  const activeIndex = USAGE_OPTIONS.findIndex(option => option.id === value)

  return (
    <div role="group" aria-label="Uso" className="relative flex h-12 items-center justify-start gap-3 isolate">
      <div
        className="absolute top-0.5 left-0 w-11 h-11 rounded-full bg-[#3a6b4d]/10 border border-[#3a6b4d]/30 backdrop-blur-md shadow-[0_0_15px_rgba(58,107,77,0.2)] z-0 transition-transform duration-500 ease-spring"
        style={{ transform: `translateX(${activeIndex * 56}px)` }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-white/60 to-transparent rounded-full opacity-80" />
      </div>

      {USAGE_OPTIONS.map(({ id, label, icon: Icon }) => {
        const isActive = value === id
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChangeAction(id)}
            title={label}
            aria-label={label}
            aria-pressed={isActive}
            className="relative w-11 h-11 rounded-full flex items-center justify-center z-10 transition-transform active:scale-90"
          >
            {!isActive && (
              <div className="absolute inset-0 rounded-full border border-white/40 bg-white/20 -z-10" />
            )}
            <div
              className={cn(
                'transition-colors duration-300',
                isActive ? 'text-[#3a6b4d] scale-110' : 'text-gray-400 hover:text-gray-600'
              )}
            >
              {Icon ? (
                <Icon className="w-5 h-5" />
              ) : (
                <div className="flex -space-x-1">
                  <Sun className="w-4 h-4" />
                  <Moon className="w-4 h-4" />
                </div>
              )}
            </div>
          </button>
        )
      })}
    </div>
  )
}

interface StatusToggleProps {
  value: ProductStatus
  onChangeAction: (value: ProductStatus) => void
}

export function StatusToggle({ value, onChangeAction }: StatusToggleProps) {
  const options: { id: ProductStatus; label: string }[] = [
    { id: 'closed', label: 'Fechado' },
    { id: 'open', label: 'Em Uso' }
  ]

  return (
    <div role="group" aria-label="Estado inicial" className="flex p-1 bg-gray-100/80 rounded-xl border border-gray-200/50 relative w-full h-12">
      {options.map(option => (
        <button
          key={option.id}
          type="button"
          aria-pressed={value === option.id}
          onClick={() => onChangeAction(option.id)}
          className={cn(
            'flex-1 text-xs font-bold rounded-lg transition-all duration-200',
            value === option.id
              ? 'bg-white text-[#3a6b4d] shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

interface CoverHeaderProps {
  imageUrl: string | null
  onPickPhotoAction: () => void
  // Aviso curto ao lado da capa; sem ele, a capa fica centralizada
  text?: string
}

// Capa com o botão de câmera em vidro para trocar
export function CoverHeader({ imageUrl, onPickPhotoAction, text }: CoverHeaderProps) {
  return (
    <div className={cn('flex items-center gap-4', !text && 'justify-center')}>
      <div className="relative w-[104px] h-[104px] shrink-0">
        {imageUrl ? (
          <div className="relative w-full h-full rounded-3xl overflow-hidden bg-white shadow-[0_8px_24px_rgba(58,107,77,0.12)]">
            <Image
              src={imageUrl}
              alt="Capa do produto"
              fill
              sizes="104px"
              className="object-cover"
            />
          </div>
        ) : (
          <button
            type="button"
            onClick={onPickPhotoAction}
            aria-label="Adicionar foto"
            className="w-full h-full rounded-3xl border-2 border-dashed border-[#8ec5a0] bg-[#f9fbf8] flex items-center justify-center active:scale-95 transition-transform"
          >
            <Upload className="w-8 h-8 text-[#5a9e74]" aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          onClick={onPickPhotoAction}
          aria-label={imageUrl ? 'Trocar foto' : 'Tirar foto'}
          className="absolute -right-1.5 -bottom-1.5 w-9 h-9 rounded-full border-2 border-white/85 bg-white/35 backdrop-blur-md backdrop-saturate-[180%] text-[#3a6b4d] flex items-center justify-center shadow-[inset_0_1px_1px_#ffffff,0_6px_16px_rgba(58,107,77,0.18)] active:scale-95 transition-transform"
        >
          <Camera className="w-4 h-4" />
        </button>
      </div>
      {text && <p className="min-w-0 text-[13px] leading-snug text-[#4f6b5a]">{text}</p>}
    </div>
  )
}

// No lugar do título da página: de onde vieram os dados (IA, catálogo…), com
// a mesma altura da linha de título das outras páginas
export function SourceHeader({
  icon: Icon,
  children,
  id
}: {
  icon: LucideIcon
  children: React.ReactNode
  id?: string
}) {
  return (
    <div className="relative z-10 flex items-center h-10 mb-6">
      <h1
        id={id}
        className={cn(
          'inline-flex items-center gap-2 h-10 pl-3 pr-4 rounded-full font-poppins text-[15px] font-semibold text-[#2f5a40]',
          GLASS_CHIP
        )}
      >
        <span className="w-7 h-7 -ml-0.5 rounded-full flex items-center justify-center bg-[#dcebe1] text-[#3a6b4d]">
          <Icon className="w-4 h-4" aria-hidden="true" />
        </span>
        {children}
      </h1>
    </div>
  )
}
