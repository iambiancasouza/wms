import Link from 'next/link'
import { Check, ChevronRight } from 'lucide-react'
import { GLASS_SURFACE } from '@/components/profile/glass'
import { FINISHED_PATH } from '@/lib/finished'

export function ProfileHistory({ finishedCount }: { finishedCount: number | null }) {
  return (
    <section aria-labelledby="history-title" className="flex flex-col gap-2.5">
      <h2
        id="history-title"
        className="mx-1 text-[13px] font-extrabold text-[#3a6b4d]/50 uppercase tracking-[0.11em]"
      >
        Histórico
      </h2>

      <div className={`rounded-[28px] p-1.5 flex flex-col ${GLASS_SURFACE}`}>
        <Link
          href={FINISHED_PATH}
          className="w-full min-h-[54px] px-3.5 flex items-center gap-3 rounded-[22px] text-left text-[#3a6b4d] active:bg-white/40 transition-colors"
        >
          <span className="w-8 h-8 shrink-0 rounded-[10px] bg-white/70 flex items-center justify-center text-[#5f8c73]">
            <Check className="w-4 h-4" strokeWidth={2.6} />
          </span>
          <span className="flex-1 text-sm font-medium">Produtos terminados</span>
          {finishedCount !== null && finishedCount > 0 && (
            <span className="text-xs text-[#4f7a60]">{finishedCount}</span>
          )}
          <ChevronRight className="w-4 h-4 text-[#8ec5a0]" />
        </Link>
      </div>
    </section>
  )
}
