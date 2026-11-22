'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  addMonths,
  subMonths,
  getDay
} from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { formatDateKey } from '@/lib/date'
import { DayRoutineStatus } from '@/lib/routine'

interface RoutineCalendarProps {
  today: Date
  todayKey: string
  routinesByDate: Map<string, DayRoutineStatus>
  onOpenDayDetailsAction: (date: Date) => void
}

export function RoutineCalendar({
  today,
  todayKey,
  routinesByDate,
  onOpenDayDetailsAction
}: RoutineCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(() =>
    startOfMonth(today)
  )

  const isCurrentMonth = currentMonth.getTime() >= startOfMonth(today).getTime()

  const nextMonth = () => {
    if (isCurrentMonth) return
    setCurrentMonth(addMonths(currentMonth, 1))
  }
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1))

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd })

  const startDayIndex = getDay(monthStart)
  const emptyDays = Array.from({ length: startDayIndex }, (_, i) => i)

  return (
    <div className="w-full bg-white/40 backdrop-blur-xl rounded-[32px] p-3 min-[360px]:p-4 md:p-6 border-2 border-white/30 shadow-xl shadow-[#3a6b4d]/5">
      <div className="flex justify-between items-center mb-5 px-1">
        <button
          onClick={prevMonth}
          aria-label="Mês anterior"
          className="p-2 text-gray-400 hover:text-[#3a6b4d] transition-colors rounded-full hover:bg-white/50 active:scale-95"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <span className="font-bold text-[#3a6b4d] uppercase whitespace-nowrap tracking-wider min-[360px]:tracking-widest text-sm">
          {format(currentMonth, 'MMMM yyyy', { locale: ptBR })}
        </span>
        <button
          onClick={nextMonth}
          disabled={isCurrentMonth}
          aria-label="Próximo mês"
          className="p-2 text-gray-400 hover:text-[#3a6b4d] transition-colors rounded-full hover:bg-white/50 active:scale-95 disabled:opacity-30 disabled:pointer-events-none"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-y-3 gap-x-1 text-center">
        {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d, i) => (
          <span
            key={`header-${i}`}
            className="text-xs font-black text-[#3a6b4d]/60 mb-2"
          >
            {d}
          </span>
        ))}

        {emptyDays.map(empty => (
          <div key={`empty-${empty}`} />
        ))}

        {daysInMonth.map(day => {
          const dayKey = formatDateKey(day)
          const isToday = dayKey === todayKey
          const isFuture = dayKey > todayKey
          const status = routinesByDate.get(dayKey)
          const hasRoutine = Boolean(status?.diurna || status?.noturna)
          const isClickable = hasRoutine || isToday

          let dayStyle = 'text-gray-500 opacity-50 cursor-default'
          if (isFuture) {
            dayStyle = 'text-gray-400 opacity-30 cursor-default'
          } else if (isToday && hasRoutine) {
            dayStyle = 'bg-[#3a6b4d]/80 text-white shadow-md cursor-pointer active:scale-95'
          } else if (isToday) {
            dayStyle = 'text-[#2f5e42] ring-2 ring-[#3a6b4d]/60 bg-white/60 cursor-pointer active:scale-95'
          } else if (hasRoutine) {
            dayStyle = 'text-[#2f5e42] bg-[#8ec5a0]/35 cursor-pointer active:scale-95'
          }

          return (
            <div
              key={dayKey}
              className="relative flex flex-col items-center justify-center h-11"
            >
              <button
                onClick={() => isClickable && onOpenDayDetailsAction(day)}
                disabled={!isClickable}
                aria-label={format(day, "d 'de' MMMM", { locale: ptBR })}
                className={`w-8 h-8 min-[360px]:w-9 min-[360px]:h-9 flex items-center justify-center rounded-full text-sm font-bold transition-all ${dayStyle}`}
              >
                {format(day, 'd')}
              </button>

              <div className="flex gap-0.5 h-1.5 mt-0.5">
                {status?.diurna && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#eab308]" />
                )}
                {status?.noturna && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#6366f1]" />
                )}
              </div>
            </div>
          )
        })}
      </div>

      <div className="flex items-center justify-center gap-4 mt-4 text-[11px] font-medium text-[#3a6b4d]/70">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#eab308]" />
          Manhã
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#6366f1]" />
          Noite
        </span>
      </div>
    </div>
  )
}
