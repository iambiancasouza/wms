'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import { Check } from 'lucide-react'
import { StaticLeaves } from '@/components/layout/staticLeaves'
import { PageHeader } from '@/components/layout/PageHeader'
import { ScrollTopButton } from '@/components/layout/ScrollTopButton'
import { FinishedProductCard } from '@/components/finished/FinishedProductCard'
import { RebuyProductModal } from '@/components/modals/RebuyProductModal'
import { EMPTY_STATE_GLASS, GLASS_SURFACE } from '@/components/profile/glass'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { getYearSummary, groupFinishedByMonth } from '@/lib/finished'
import { useFinishedProducts } from '@/hooks/useFinishedProducts'

function SummaryNumber({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col items-center text-center gap-0.5">
      <span className="font-poppins text-[28px] font-normal leading-none text-[#3a6b4d]">
        {value}
      </span>
      <span className="text-[11px] font-medium text-[#3a6b4d]/75">{label}</span>
    </div>
  )
}

export default function FinishedProductsPage() {
  const {
    items,
    isLoading,
    rebuying,
    setRebuying,
    isSavingRebuy,
    confirmRebuy
  } = useFinishedProducts()

  const summary = useMemo(() => getYearSummary(items), [items])
  const groups = useMemo(() => groupFinishedByMonth(items), [items])

  return (
    <div className="relative min-h-screen pb-20 overflow-x-hidden bg-[#f0f5ed]">
      <div className="fixed inset-0 pointer-events-none z-0">
        <StaticLeaves fadeTop />
      </div>

      <div className="container mx-auto px-5 pt-2 relative z-10">
        <div className="w-full max-w-3xl mx-auto flex flex-col gap-5">
          <PageHeader
            title="Produtos terminados"
            subtitle="Tudo que você já usou até o fim."
          />

          {isLoading ? (
            <div className="flex flex-col gap-3">
              <div className="h-[118px] rounded-[28px] bg-white/50 animate-pulse" />
              {[1, 2, 3].map(item => (
                <div
                  key={item}
                  className="h-[78px] rounded-[24px] bg-white/50 animate-pulse"
                />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div
              className={`flex flex-col items-center text-center rounded-[28px] px-6 py-10 ${EMPTY_STATE_GLASS}`}
            >
              <div className="w-16 h-16 rounded-[22px] flex items-center justify-center mb-4 text-[#3a6b4d] bg-[linear-gradient(145deg,rgba(142,197,160,0.35),rgba(255,255,255,0.8))] shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_6px_14px_rgba(58,107,77,0.1)]">
                <Check className="w-7 h-7" strokeWidth={2.4} />
              </div>
              <h3 className="font-poppins text-lg font-semibold text-[#2f5a40]">
                Nenhum produto terminado ainda
              </h3>
              <p className="text-sm text-[#3a6b4d]/65 max-w-xs mt-1 mb-6">
                Quando acabar um produto, toque em &quot;Terminei&quot; no card
                dele. Ele aparece aqui com quanto tempo durou.
              </p>
              <Link
                href="/collection/products"
                className={cn(buttonVariants({ variant: 'primary' }), 'h-11 px-8')}
              >
                Ir para a coleção
              </Link>
            </div>
          ) : (
            <>
              <section
                aria-label={`Resumo de ${summary.year}`}
                className={`rounded-[28px] p-4 flex flex-col gap-3 ${GLASS_SURFACE}`}
              >
                <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#3a6b4d]">
                  Seu {summary.year}
                </h2>
                <div className="grid grid-cols-3 gap-2">
                  <SummaryNumber
                    value={String(summary.total)}
                    label={summary.total === 1 ? 'terminado' : 'terminados'}
                  />
                  <SummaryNumber
                    value={summary.averageDays ? String(summary.averageDays) : '–'}
                    label="dias em média"
                  />
                  <SummaryNumber
                    value={String(summary.wouldRebuy)}
                    label="recompraria"
                  />
                </div>
              </section>

              {groups.map(group => (
                <section key={group.key} className="flex flex-col gap-3">
                  <div className="flex items-center gap-3 px-1">
                    <h2 className="shrink-0 text-[11px] font-bold uppercase tracking-[0.14em] text-[#3a6b4d]">
                      {group.label}
                    </h2>
                    <span
                      aria-hidden="true"
                      className="flex-1 h-px bg-[#3a6b4d]/15"
                    />
                  </div>
                  {group.items.map(item => (
                    <FinishedProductCard
                      key={item.id}
                      item={item}
                      onRebuyAction={setRebuying}
                    />
                  ))}
                </section>
              ))}
            </>
          )}
        </div>
      </div>

      <ScrollTopButton />

      {rebuying && (
        <RebuyProductModal
          productName={rebuying.name}
          isSaving={isSavingRebuy}
          onCloseAction={() => setRebuying(null)}
          onConfirmAction={confirmRebuy}
        />
      )}
    </div>
  )
}
