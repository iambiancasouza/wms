import {
  Droplet,
  Hand,
  Snowflake,
  Sparkles,
  Syringe,
  Zap
} from 'lucide-react'
import type { ProcedureStatus } from '@/types/procedure'

// Ícone pelo tipo do procedimento, a partir do nome digitado
export function ProcedureIcon({
  name,
  className
}: {
  name: string
  className?: string
}) {
  const n = name.toLowerCase()
  const has = (...words: string[]) => words.some(word => n.includes(word))

  if (has('laser', 'luz', 'radiofrequ', 'ultrassom')) {
    return <Zap className={className} />
  }
  if (has('criolip')) return <Snowflake className={className} />
  if (has('drenagem', 'massagem')) return <Hand className={className} />
  if (has('limpeza', 'hidrata', 'peeling')) {
    return <Droplet className={className} />
  }
  if (
    has(
      'agulha',
      'toxina',
      'botox',
      'preenchimento',
      'bioestimulador',
      'harmoniza'
    )
  ) {
    return <Syringe className={className} />
  }
  return <Sparkles className={className} />
}

export const STATUS_STYLES: Record<
  ProcedureStatus,
  { label: string; textClassName: string; dotClassName: string }
> = {
  scheduled: {
    label: 'Agendado',
    textClassName: 'text-[#1f6178]',
    dotClassName: 'bg-[#2f86a3] shadow-[0_0_0_3px_rgba(47,134,163,0.15)]'
  },
  ongoing: {
    label: 'Em andamento',
    textClassName: 'text-[#3a6b4d]',
    dotClassName: 'bg-[#5f8c73] shadow-[0_0_0_3px_rgba(95,140,115,0.18)]'
  },
  done: {
    label: 'Realizado',
    textClassName: 'text-gray-500',
    dotClassName: 'bg-gray-400'
  }
}
