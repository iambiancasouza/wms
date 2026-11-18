'use client'

import { Edit2, Trash2 } from 'lucide-react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { normalizeDateKey, parseDateKey } from '@/lib/date'
import { GLASS_SURFACE } from '@/components/profile/glass'
import { cn } from '@/lib/utils'
import {
  ProcedureIcon,
  STATUS_STYLES
} from '@/components/procedures/procedureVisuals'
import type { ProcedureItem } from '@/types/procedure'

interface Props {
  procedure: ProcedureItem
  onEditAction: (procedure: ProcedureItem) => void
  onDeleteAction: (procedure: ProcedureItem) => void
}

const ACTION_CLASS =
  'w-9 h-9 rounded-full flex items-center justify-center transition-all active:scale-90 border border-white/80 bg-white/60 text-[#3a6b4d]/70 shadow-[inset_0_1px_1px_#ffffff,0_2px_6px_rgba(58,107,77,0.06)]'

export function ProcedureCard({
  procedure,
  onEditAction,
  onDeleteAction
}: Props) {
  const status = STATUS_STYLES[procedure.status]
  const date = procedure.date
    ? parseDateKey(normalizeDateKey(procedure.date))
    : null

  return (
    <article
      className={cn(
        'relative w-full flex items-center gap-3.5 rounded-[24px] p-3 pr-3.5',
        GLASS_SURFACE,

        'bg-[radial-gradient(ellipse_at_center,rgba(142,197,160,0.1)_0%,rgba(255,255,255,0.9)_70%)]'
      )}
    >
      <div className="relative shrink-0 w-[52px] h-[52px] rounded-[18px] flex items-center justify-center text-[#3a6b4d] bg-[linear-gradient(145deg,rgba(142,197,160,0.32),rgba(255,255,255,0.75))] shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_4px_10px_rgba(58,107,77,0.08)]">
        <ProcedureIcon name={procedure.name} className="w-[22px] h-[22px]" />
      </div>

      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <h3 className="font-poppins text-[15px] font-semibold leading-tight text-[#2f5a40] truncate">
          {procedure.name}
        </h3>

        <p className="flex items-center gap-1.5 text-xs text-[#3a6b4d]/65 min-w-0">
          {date && (
            <span className="shrink-0 font-medium text-[#3a6b4d]/80">
              {format(date, "dd 'de' MMM", { locale: ptBR }).replace('.', '')}
            </span>
          )}
          {date && procedure.professional && (
            <span
              aria-hidden="true"
              className="w-1 h-1 rounded-full bg-[#3a6b4d]/30 shrink-0"
            />
          )}
          {procedure.professional && (
            <span className="truncate">{procedure.professional}</span>
          )}
        </p>

        <span
          className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${status.textClassName}`}
        >
          <span
            aria-hidden="true"
            className={`w-1.5 h-1.5 rounded-full ${status.dotClassName}`}
          />
          {status.label}
        </span>
      </div>

      <div className="shrink-0 flex gap-1.5">
        <button
          type="button"
          onClick={() => onEditAction(procedure)}
          aria-label={`Editar ${procedure.name}`}
          title="Editar"
          className={`${ACTION_CLASS} hover:text-[#3a6b4d] hover:bg-white/90`}
        >
          <Edit2 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => onDeleteAction(procedure)}
          aria-label={`Excluir ${procedure.name}`}
          title="Excluir"
          className={`${ACTION_CLASS} hover:text-red-500 hover:bg-white/90`}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </article>
  )
}
