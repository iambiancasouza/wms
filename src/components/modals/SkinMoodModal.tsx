'use client'

import { Check, Loader2, X } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  MAX_SKIN_MOODS as MAX_MOODS,
  MOOD_VISUALS,
  SkinMoodCard
} from '@/components/skin/SkinMoodCard'
import { SKIN_MOOD_OPTIONS, SkinMood } from '@/types/skin'

interface Props {
  open: boolean
  selectedMoods: SkinMood[]
  isSaving: boolean
  hasMoodToday: boolean
  onCloseAction: () => void
  onToggleAction: (mood: SkinMood) => void
  onSubmitAction: () => void
}

export function SkinMoodModal({
  open,
  selectedMoods,
  isSaving,
  hasMoodToday,
  onCloseAction,
  onToggleAction,
  onSubmitAction
}: Props) {
  const isFull = selectedMoods.length >= MAX_MOODS
  const selectedOptions = SKIN_MOOD_OPTIONS.filter(option =>
    selectedMoods.includes(option.value)
  )

  return (
    <>
      <div
        className={`fixed inset-0 bg-black/20 backdrop-blur-sm z-[105] transition-opacity duration-300 ${
          open ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onCloseAction}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="skin-mood-title"
        className={`fixed inset-x-0 bottom-0 z-[110] bg-white/55 backdrop-blur-2xl backdrop-saturate-150 border-t border-white/80 rounded-t-[26px] px-[22px] pt-[18px] pb-[30px] shadow-[0_-10px_40px_rgba(0,0,0,0.1),inset_0_1px_0_rgba(255,255,255,0.9)] transform transition-transform duration-500 ease-out ${
          open ? 'translate-y-0' : 'translate-y-full pointer-events-none'
        }`}
      >
        <button
          onClick={onCloseAction}
          aria-label="Fechar"
          className="absolute top-2.5 right-2.5 w-11 h-11 flex items-center justify-center text-gray-500 hover:text-[#3a6b4d] transition-colors"
        >
          <X size={20} />
        </button>

        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-1 bg-gray-400/45 rounded-full" />

          <div className="flex flex-col items-center gap-1.5 text-center">
            <h2
              id="skin-mood-title"
              className="text-xl font-bold text-[#3a6b4d] font-poppins"
            >
              Como sua pele está hoje?
            </h2>
            <p className="text-[13px] text-gray-500">
              Toque para escolher até {MAX_MOODS} estados
            </p>
          </div>

          <div className="w-full grid grid-cols-3 gap-2.5">
            {SKIN_MOOD_OPTIONS.map(option => {
              const isSelected = selectedMoods.includes(option.value)
              return (
                <SkinMoodCard
                  key={option.value}
                  mood={option.value}
                  label={option.label}
                  isSelected={isSelected}
                  isDimmed={!isSelected && isFull}
                  onToggleAction={onToggleAction}
                />
              )
            })}
          </div>

          {selectedOptions.length > 0 && (
            <div className="w-full px-1 flex flex-col justify-center gap-1">
              {selectedOptions.map(option => (
                <p
                  key={option.value}
                  className="text-xs leading-snug text-gray-600"
                >
                  <span
                    className="font-bold"
                    style={{ color: MOOD_VISUALS[option.value].color }}
                  >
                    {option.label}:
                  </span>{' '}
                  {option.description}
                </p>
              ))}
            </div>
          )}

          <button
            onClick={onSubmitAction}
            disabled={isSaving}
            className={cn(buttonVariants({ variant: 'glass' }), 'w-full h-[52px] gap-2 text-[15px] disabled:opacity-70')}
          >
            {isSaving ? (
              <Loader2 className="w-[17px] h-[17px] animate-spin" />
            ) : (
              <Check className="w-[17px] h-[17px]" />
            )}
            {hasMoodToday
              ? 'Editar estado da pele'
              : 'Registrar estado da pele'}
          </button>
        </div>
      </div>
    </>
  )
}
