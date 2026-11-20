'use client'

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  CalendarCheck,
  CalendarDays,
  Check,
  Droplet,
  Flame,
  Sparkles
} from 'lucide-react'
import { formatShortDate } from '@/lib/profile'
import { FINISHED_PATH } from '@/lib/finished'
import { STAT_CARD_GLASS } from '@/components/profile/glass'
import type { ProfileStats } from '@/types/profile'

const AUTOPLAY_DELAY_MS = 3500
// Depois que o usuário mexe no carrossel, a troca automática espera esse tempo
const AUTOPLAY_RESUME_MS = 8000

function BottleIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="9" y="2" width="6" height="3.5" rx="1" />
      <path d="M10 5.5v2.8L7.6 10.9A2.2 2.2 0 0 0 7 12.4V20a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-7.6a2.2 2.2 0 0 0-.6-1.5L14 8.3V5.5" />
      <path d="M7 15h10" />
    </svg>
  )
}

function StatCard({
  href,
  icon,
  label,
  texturePosition,
  children
}: {
  href: string
  icon: ReactNode
  label: string
  texturePosition: string
  children: ReactNode
}) {
  return (
    <Link
      href={href}
      prefetch={false}
      data-stat-card
      className="snap-start shrink-0 relative w-[168px] h-[164px] rounded-[26px] overflow-hidden shadow-[0_0_0_0.5px_rgba(58,107,77,0.12),0_8px_24px_rgba(58,107,77,0.1)] active:scale-[0.98] transition-transform"
    >
      <Image
        src="/bgCard.jpg"
        alt=""
        fill
        sizes="168px"
        className="object-cover"
        style={{ objectPosition: texturePosition }}
      />
      <div
        aria-hidden="true"
        className={`absolute inset-0 ${STAT_CARD_GLASS}`}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 rounded-[26px] pointer-events-none shadow-[inset_0_0_14px_rgba(255,255,255,0.55),inset_0_2px_1px_rgba(255,255,255,0.85),inset_0_-2px_2px_rgba(58,107,77,0.12)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 rounded-[26px] p-[1.5px] pointer-events-none"
        style={{
          background:
            'linear-gradient(135deg, rgba(255,255,255,1) 0%, rgba(255,255,255,0.45) 25%, rgba(255,255,255,0.12) 50%, rgba(255,255,255,0.45) 75%, rgba(255,255,255,0.95) 100%)',
          mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)',
          WebkitMask:
            'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
          WebkitMaskComposite: 'xor'
        }}
      />

      <div className="relative h-full p-4 flex flex-col items-center justify-between text-center">
        <div className="flex items-center gap-1.5 text-[#3a6b4d]/85">
          {icon}
          <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#3a6b4d]">
            {label}
          </span>
        </div>
        {children}
      </div>
    </Link>
  )
}

function BigNumber({ value, suffix }: { value: number; suffix?: string }) {
  return (
    <div className="flex items-baseline gap-1">
      <span className="font-poppins text-[38px] font-normal leading-none tracking-tight text-[#3a6b4d]">
        {value}
      </span>
      {suffix && <span className="text-xs text-[#3a6b4d]/85">{suffix}</span>}
    </div>
  )
}

function Caption({ children }: { children: ReactNode }) {
  return (
    <span className="text-[11px] font-medium text-[#3a6b4d]">{children}</span>
  )
}

export function ProfileStatsCarousel({
  stats,
  isLoading
}: {
  stats: ProfileStats | null
  isLoading: boolean
}) {
  const trackRef = useRef<HTMLDivElement>(null)
  const pausedUntilRef = useRef(0)
  const [activeIndex, setActiveIndex] = useState(0)
  const [pageCount, setPageCount] = useState(1)

  const getStep = useCallback(() => {
    const track = trackRef.current
    const card = track?.querySelector<HTMLElement>('[data-stat-card]')
    if (!track || !card) return 0
    return (
      card.offsetWidth + parseFloat(getComputedStyle(track).columnGap || '0')
    )
  }, [])

  const goTo = useCallback(
    (index: number) => {
      const track = trackRef.current
      const step = getStep()
      if (!track || !step) return
      track.scrollTo({ left: index * step, behavior: 'smooth' })
    },
    [getStep]
  )

  // Quantas posições o carrossel tem, considerando a largura visível
  useEffect(() => {
    const track = trackRef.current
    if (!track || !stats) return

    const update = () => {
      const step = getStep()
      if (!step) return
      const maxScroll = track.scrollWidth - track.clientWidth
      setPageCount(Math.max(1, Math.ceil(maxScroll / step) + 1))
    }

    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [getStep, stats])

  // Troca automática, desligada para quem prefere menos movimento
  useEffect(() => {
    if (!stats || pageCount <= 1) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const timer = setInterval(() => {
      if (performance.now() < pausedUntilRef.current) return
      goTo((activeIndex + 1) % pageCount)
    }, AUTOPLAY_DELAY_MS)

    return () => clearInterval(timer)
  }, [activeIndex, goTo, pageCount, stats])

  const handleScroll = () => {
    const track = trackRef.current
    const step = getStep()
    if (!track || !step) return
    setActiveIndex(Math.min(pageCount - 1, Math.round(track.scrollLeft / step)))
  }

  // timeStamp do evento usa o mesmo relógio que performance.now()
  const pauseAutoplay = (event: { timeStamp: number }) => {
    pausedUntilRef.current = event.timeStamp + AUTOPLAY_RESUME_MS
  }

  return (
    <section aria-labelledby="stats-title" className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between mx-1">
        <h2
          id="stats-title"
          className="text-[13px] font-extrabold text-[#3a6b4d]/50 uppercase tracking-[0.11em]"
        >
          Meu resumo
        </h2>
        {stats && pageCount > 1 && (
          <div className="flex gap-1.5">
            {Array.from({ length: pageCount }, (_, index) => (
              <button
                key={index}
                type="button"
                aria-label={`Ir para o grupo ${index + 1}`}
                aria-current={index === activeIndex}
                onClick={event => {
                  pauseAutoplay(event)
                  goTo(index)
                }}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  index === activeIndex
                    ? 'w-[18px] bg-[#5f8c73]'
                    : 'w-1.5 bg-[#5f8c73]/35'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      <div
        ref={trackRef}
        onScroll={handleScroll}
        onPointerDown={pauseAutoplay}
        onTouchStart={pauseAutoplay}
        className="-mx-5 px-5 pt-1 pb-4 flex gap-2.5 overflow-x-auto snap-x snap-mandatory scroll-px-5 no-scrollbar"
      >
        {isLoading || !stats ? (
          [1, 2, 3].map(item => (
            <div
              key={item}
              className="shrink-0 w-[168px] h-[164px] rounded-[26px] bg-white/40 animate-pulse"
            />
          ))
        ) : (
          <>
            <StatCard
              href="/collection/products"
              icon={<BottleIcon className="w-[15px] h-[15px]" />}
              label="Produtos"
              texturePosition="30% 35%"
            >
              <BigNumber value={stats.products.total} />
              <div className="w-full flex flex-col gap-1.5">
                <div aria-hidden="true" className="flex gap-[3px] h-[5px]">
                  {stats.products.total === 0 ? (
                    <div className="flex-1 rounded-full bg-[#3a6b4d]/20" />
                  ) : (
                    <>
                      <div
                        style={{ flex: stats.products.open }}
                        className="rounded-full bg-[#5f8c73]"
                      />
                      <div
                        style={{ flex: stats.products.closed }}
                        className="rounded-full bg-[#3a6b4d]/25"
                      />
                      <div
                        style={{ flex: stats.products.expiring }}
                        className="rounded-full bg-[#3a6b4d]"
                      />
                    </>
                  )}
                </div>
                <Caption>
                  {stats.products.open} em uso · {stats.products.expiring}{' '}
                  vencendo
                </Caption>
              </div>
            </StatCard>

            <StatCard
              href={FINISHED_PATH}
              icon={<Check className="w-[15px] h-[15px]" strokeWidth={2.6} />}
              label="Terminados"
              texturePosition="55% 55%"
            >
              <BigNumber value={stats.finished.total} />
              <Caption>
                {stats.finished.averageDays
                  ? `${stats.finished.averageDays} dias em média`
                  : 'Nenhum ainda'}
              </Caption>
            </StatCard>

            <StatCard
              href="/collection/procedures"
              icon={<Sparkles className="w-[15px] h-[15px]" />}
              label="Procedimentos"
              texturePosition="70% 80%"
            >
              <BigNumber value={stats.procedures.total} />
              <Caption>
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <CalendarDays className="w-[11px] h-[11px] shrink-0" />
                  {stats.procedures.nextDate
                    ? `Próximo · ${formatShortDate(stats.procedures.nextDate)}`
                    : 'Nenhum agendado'}
                </span>
              </Caption>
            </StatCard>

            <StatCard
              href="/routines"
              icon={<CalendarCheck className="w-[15px] h-[15px]" />}
              label="Rotinas"
              texturePosition="50% 10%"
            >
              <BigNumber value={stats.routines.total} />
              <div className="flex flex-col items-center gap-1.5">
                <div className="flex gap-[5px]" aria-hidden="true">
                  {stats.routines.week.map(day => (
                    <div
                      key={day.dateKey}
                      title={day.label}
                      className={`w-[9px] h-[9px] rounded-full ${
                        day.done
                          ? 'bg-[#5f8c73]'
                          : day.isFuture
                            ? 'border-[1.5px] border-[#5f8c73]'
                            : 'bg-[#3a6b4d]/25'
                      }`}
                    />
                  ))}
                </div>
                <Caption>
                  {stats.routines.week.filter(day => day.done).length} de 7 dias
                  nesta semana
                </Caption>
              </div>
            </StatCard>

            <StatCard
              href="/routines"
              icon={<Flame className="w-[15px] h-[15px]" />}
              label="Sequência"
              texturePosition="20% 60%"
            >
              <BigNumber
                value={stats.streak.current}
                suffix={stats.streak.current === 1 ? 'dia' : 'dias'}
              />
              <div className="w-full flex flex-col gap-1.5">
                <div
                  aria-hidden="true"
                  className="h-[5px] rounded-full bg-[#3a6b4d]/20 overflow-hidden"
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#8ec5a0] to-[#5f8c73]"
                    style={{
                      width: `${
                        stats.streak.record > 0
                          ? Math.min(
                              100,
                              (stats.streak.current / stats.streak.record) * 100
                            )
                          : 0
                      }%`
                    }}
                  />
                </div>
                <Caption>Recorde: {stats.streak.record} dias</Caption>
              </div>
            </StatCard>

            <StatCard
              href="/"
              icon={<Droplet className="w-[15px] h-[15px]" />}
              label="Sua pele"
              texturePosition="80% 40%"
            >
              <span className="font-poppins text-[26px] font-normal leading-tight text-[#3a6b4d]">
                {stats.skin.topMood ?? 'Sem registro'}
              </span>
              <div className="flex flex-col items-center gap-1.5">
                <div
                  aria-hidden="true"
                  className="flex items-end gap-1 h-[18px]"
                >
                  {stats.skin.days.map(day => (
                    <div
                      key={day.dateKey}
                      className={`w-1.5 rounded-[3px] ${
                        day.level === 'top'
                          ? 'h-[18px] bg-[#5f8c73]'
                          : day.level === 'logged'
                            ? 'h-[11px] bg-[#5f8c73]/55'
                            : 'h-[5px] bg-[#3a6b4d]/20'
                      }`}
                    />
                  ))}
                </div>
                <Caption>
                  {stats.skin.topMood
                    ? 'mais frequente na semana'
                    : 'registre como está sua pele'}
                </Caption>
              </div>
            </StatCard>
          </>
        )}
      </div>
    </section>
  )
}
