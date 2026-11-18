'use client'

import type { CSSProperties, ComponentType, SVGProps } from 'react'
import { Check, Cloud, DropletOff, Droplets, Flame, Sparkles } from 'lucide-react'
import type { SkinMood } from '@/types/skin'

export const MAX_SKIN_MOODS = 2

type IconComponent = ComponentType<SVGProps<SVGSVGElement> & { size?: number }>

// Rosto com pontinhos (não existe no lucide)
function AcneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <circle cx="12" cy="12" r="10" />
      <circle cx="9" cy="9.5" r="1.3" />
      <circle cx="15.5" cy="10" r="1" />
      <circle cx="12.5" cy="15.5" r="1.5" />
    </svg>
  )
}

// Ícone e cor de cada estado. As cores são uma paleta secundária, usada para
// diferenciar categorias; o verde continua sendo a cor principal do app.
interface MoodVisual {
  icon: IconComponent
  color: string
  rgb: string
  // Círculo do ícone com cores próprias (fundo parado, fundo selecionado e
  // cor do ícone selecionado); sem isso, usa a cor do estado
  iconCircle?: { idle: string; selected: string; selectedIcon: string }
}

export const MOOD_VISUALS: Record<SkinMood, MoodVisual> = {
  normal: {
    icon: Sparkles,
    color: '#b8770f',
    rgb: '255,180,50',
    iconCircle: {
      idle: 'linear-gradient(145deg, rgba(255,214,90,0.45), rgba(255,184,46,0.3))',
      selected: 'linear-gradient(145deg, #ffd65a, #ffac33)',
      selectedIcon: '#7a5200'
    }
  },
  dry: { icon: DropletOff, color: '#8c7a66', rgb: '140,122,102' },
  oily: { icon: Droplets, color: '#2f86a3', rgb: '47,134,163' },
  acneic: { icon: AcneIcon, color: '#c4566f', rgb: '196,86,111' },
  sensitive: { icon: Flame, color: '#d0663f', rgb: '208,102,63' },
  dull: { icon: Cloud, color: '#7a68b0', rgb: '122,104,176' }
}

function getCardStyle(rgb: string, isSelected: boolean): CSSProperties {
  return {
    borderColor: isSelected ? `rgba(${rgb},0.45)` : 'rgba(255,255,255,0.85)',
    background: `radial-gradient(ellipse at top, rgba(255,255,255,${
      isSelected ? 0.55 : 0.7
    }) 0%, rgba(${rgb},${isSelected ? 0.22 : 0.1}) 100%)`,
    boxShadow: `inset 0 1px 0 rgba(255,255,255,0.9), 0 ${
      isSelected ? '8px 22px' : '4px 14px'
    } rgba(${rgb},${isSelected ? 0.3 : 0.12})`
  }
}

const SIZES = {
  // Modal do celular
  md: {
    card: 'h-[104px] rounded-[22px] gap-2.5',
    circle: 'w-11 h-11',
    icon: 'w-[22px] h-[22px]',
    label: 'text-[13px]',
    check: 'top-2 right-2 w-[18px] h-[18px]'
  },
  // Painel do notebook (cabe na altura dos cartões Diurna/Noturna)
  sm: {
    card: 'h-full min-h-0 rounded-[18px] gap-1.5',
    circle: 'w-[34px] h-[34px]',
    icon: 'w-[18px] h-[18px]',
    label: 'text-xs',
    check: 'top-1.5 right-1.5 w-4 h-4'
  }
}

interface Props {
  mood: SkinMood
  label: string
  isSelected: boolean
  // Já há 2 escolhidos e este não é um deles
  isDimmed: boolean
  size?: keyof typeof SIZES
  onToggleAction: (mood: SkinMood) => void
}

export function SkinMoodCard({
  mood,
  label,
  isSelected,
  isDimmed,
  size = 'md',
  onToggleAction
}: Props) {
  const { icon: Icon, color, rgb, iconCircle } = MOOD_VISUALS[mood]
  const styles = SIZES[size]

  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={() => onToggleAction(mood)}
      style={getCardStyle(rgb, isSelected)}
      className={`relative border-[1.5px] backdrop-blur-md backdrop-saturate-150 flex flex-col items-center justify-center transition-all duration-200 active:scale-95 ${
        styles.card
      } ${isDimmed ? 'opacity-55' : ''}`}
    >
      {isSelected && (
        <span
          aria-hidden="true"
          className={`absolute rounded-full flex items-center justify-center ${styles.check}`}
          style={{
            background: iconCircle?.selected ?? color,
            color: iconCircle?.selectedIcon ?? '#ffffff'
          }}
        >
          <Check className="w-[11px] h-[11px]" strokeWidth={3} />
        </span>
      )}

      <span
        className={`rounded-full flex items-center justify-center transition-all duration-200 ${styles.circle}`}
        style={{
          background: isSelected
            ? (iconCircle?.selected ?? color)
            : (iconCircle?.idle ?? `rgba(${rgb},0.16)`),
          color: isSelected ? (iconCircle?.selectedIcon ?? '#ffffff') : color
        }}
      >
        <Icon className={styles.icon} strokeWidth={1.8} aria-hidden="true" />
      </span>

      <span className={`font-semibold text-gray-700 ${styles.label}`}>
        {label}
      </span>
    </button>
  )
}
