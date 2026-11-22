'use client'

import { useState, useMemo } from 'react'
import { HomeDataProvider, useHomeData } from '@/providers/HomeDataProvider'
import { motion } from 'framer-motion'
import { StreakCard } from '@/components/routines/StreakCard'
import { ViewToggle } from '@/components/routines/ViewToggle'
import { RoutineTimeline } from '@/components/routines/RoutineTimeline'
import { RoutineCalendar } from '@/components/routines/RoutineCalendar'
import { RoutinesPageSkeleton } from '@/components/routines/RoutinesPageSkeleton'
import { PageHeader } from '@/components/layout/PageHeader'
import { RoutineHistoryModal } from '@/components/modals/RoutineHistoryModal'
import { JournalingModal } from '@/components/modals/JournalingModal'
import { Product, Routine } from '@/types/db'
import { formatDateKey } from '@/lib/date'
import {
  RoutinePeriod,
  buildRoutinesByDate,
  findRoutine,
  parseRoutineProducts
} from '@/lib/routine'
import { useTodayLocal } from '@/hooks/useTodayLocal'

type ViewMode = 'timeline' | 'calendar'

interface JournalingConfig {
  period: RoutinePeriod
  targetDate: Date
  initialProducts?: Product[]
  routineId?: string
  initialNotes?: string
}

function RoutinesContent() {
  const { routines, loading, products, allProducts, refresh } = useHomeData()
  const { today, todayKey } = useTodayLocal()
  const [view, setView] = useState<ViewMode>('timeline')
  const [selectedHistoryDate, setSelectedHistoryDate] = useState<Date | null>(null)
  const [journalingConfig, setJournalingConfig] = useState<JournalingConfig | null>(null)

  const routinesByDate = useMemo(() => buildRoutinesByDate(routines || []), [routines])

  if (loading || !today) {
    return <RoutinesPageSkeleton />
  }

  const openJournaling = (
    period: RoutinePeriod,
    targetDate: Date,
    overrides?: { products?: Product[]; notes?: string }
  ) => {
    const existing = findRoutine(routines || [], formatDateKey(targetDate), period)

    setSelectedHistoryDate(null)
    setJournalingConfig({
      period,
      targetDate,
      // Se já existe rotina nesse dia/período, edita a existente em vez de criar outra
      routineId: existing?.id,
      initialProducts: overrides?.products ?? parseRoutineProducts(existing?.products),
      initialNotes: existing?.notes || overrides?.notes || ''
    })
  }

  const handleRepeatRoutine = (routine: Routine) => {
    openJournaling(routine.period as RoutinePeriod, today, {
      products: parseRoutineProducts(routine.products),
      notes: (routine.notes as string | null) || ''
    })
  }

  const handleEditFromHistory = (
    period: RoutinePeriod,
    _products: Product[],
    _routineId?: string,
    editDate?: Date
  ) => {
    openJournaling(period, editDate || selectedHistoryDate || today)
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full min-h-screen px-5 pt-2 pb-20 flex flex-col gap-6"
      >
        <PageHeader title="Histórico" subtitle="Sua jornada de autocuidado." />

        <StreakCard routines={routines} />
        <ViewToggle currentView={view} onViewChange={setView} />

        <section className="flex-1 w-full mt-2">
          {view === 'timeline' ? (
            <RoutineTimeline
              routines={routines}
              onRepeatAction={handleRepeatRoutine}
            />
          ) : (
            <RoutineCalendar
              key={todayKey}
              today={today}
              todayKey={todayKey}
              routinesByDate={routinesByDate}
              onOpenDayDetailsAction={date => setSelectedHistoryDate(date)}
            />
          )}
        </section>
      </motion.div>

      {selectedHistoryDate && (
        <RoutineHistoryModal
          date={selectedHistoryDate}
          routines={routines}
          allProducts={allProducts || products || []}
          onCloseAction={() => setSelectedHistoryDate(null)}
          onEditAction={handleEditFromHistory}
        />
      )}

      {journalingConfig && (
        <JournalingModal
          period={journalingConfig.period}
          targetDate={journalingConfig.targetDate}
          initialSelectedProducts={journalingConfig.initialProducts}
          routineId={journalingConfig.routineId}
          initialNotes={journalingConfig.initialNotes}
          products={products || allProducts || []}
          onCloseAction={() => setJournalingConfig(null)}
          onSavedAction={() => refresh({ force: true })}
          onNavigateDateAction={date => openJournaling(journalingConfig.period, date)}
        />
      )}
    </>
  )
}

export default function RotinasPage() {
  return (
    <HomeDataProvider>
      <RoutinesContent />
    </HomeDataProvider>
  )
}
