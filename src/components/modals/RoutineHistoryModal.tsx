'use client'

import { useMemo, useState } from 'react'
import Image from 'next/image'
import { X, Sun, Moon, Loader2, Pencil, ChevronLeft, ChevronRight } from 'lucide-react'
import { format, addDays, subDays } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { useRoutineHistory } from '@/hooks/useRoutineHistory'
import { useTodayLocal } from '@/hooks/useTodayLocal'
import { Product, Routine } from '@/types/db'
import { StaticLeaves } from '@/components/layout/staticLeaves'
import { formatDateKey, normalizeDateKey } from '@/lib/date'
import { parseRoutineProducts } from '@/lib/routine'

interface RoutineHistoryModalProps {
  date: Date
  onCloseAction: () => void
  onEditAction?: (period: 'diurna' | 'noturna', products: Product[], routineId?: string, editDate?: Date, notes?: string | null) => void
  allProducts: Product[]
  readOnly?: boolean
  /** Rotinas já carregadas. Quando informado, o modal não consulta o Supabase. */
  routines?: Routine[]
}

export function RoutineHistoryModal({
  date,
  onCloseAction,
  onEditAction,
  allProducts,
  readOnly = false,
  routines: loadedRoutines,
}: RoutineHistoryModalProps) {
  const [currentDate, setCurrentDate] = useState(date)
  const { todayKey } = useTodayLocal()
  const currentDateKey = formatDateKey(currentDate)
  const canGoForward = !todayKey || currentDateKey < todayKey

  const { routines: fetchedRoutines, loading } = useRoutineHistory(currentDate, {
    enabled: !loadedRoutines
  })

  const routines = useMemo(
    () =>
      loadedRoutines
        ? loadedRoutines.filter(
            r => r.routine_date && normalizeDateKey(r.routine_date) === currentDateKey
          )
        : fetchedRoutines,
    [loadedRoutines, fetchedRoutines, currentDateKey]
  )

  const morningRoutine = routines.find((r: Routine) => r.period === 'diurna')
  const eveningRoutine = routines.find((r: Routine) => r.period === 'noturna')

  const morningProducts = parseRoutineProducts(morningRoutine?.products)
  const eveningProducts = parseRoutineProducts(eveningRoutine?.products)
  const morningNotes = morningRoutine?.notes || ''
  const eveningNotes = eveningRoutine?.notes || ''

  return (
    <div className="fixed inset-0 z-[120] bg-[#f0f5ed] animate-in slide-in-from-bottom duration-500 overflow-y-auto no-scrollbar">
      <div className="fixed inset-0 pointer-events-none z-0">
        <StaticLeaves />
      </div>

      <div className="relative z-10 w-full min-h-full p-4 md:p-6 pb-6 md:pb-10 pt-[calc(env(safe-area-inset-top)+1.5rem)] md:pt-[calc(env(safe-area-inset-top)+2.5rem)]">
        <div className="w-full max-w-2xl mx-auto bg-white/60 backdrop-blur-md border border-white/80 shadow-[0_8px_30px_rgb(0,0,0,0.06)] rounded-[40px] p-6 md:p-8 flex flex-col h-auto min-h-[85vh] relative overflow-hidden">
          
          <div className="flex justify-between items-start">
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-[#3a6b4d] font-poppins">
                Rotina de:
              </h2>
              <div className="flex items-center gap-2 pb-4">
                <button 
                  onClick={() => setCurrentDate(subDays(currentDate, 1))}
                  className="p-1 rounded-full hover:bg-white/60 text-[#5f8c73] transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <p className="text-[#5f8c73] text-[10px] font-bold uppercase tracking-[0.1em] flex items-center">
                  {format(currentDate, "dd 'de' MMMM, yyyy", { locale: ptBR })}
                </p>
                <button
                  onClick={() => canGoForward && setCurrentDate(addDays(currentDate, 1))}
                  disabled={!canGoForward}
                  aria-label="Próximo dia"
                  className="p-1 rounded-full hover:bg-white/60 text-[#5f8c73] transition-colors disabled:opacity-30 disabled:pointer-events-none"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
            <button
              onClick={onCloseAction}
              className="p-2.5 bg-white/70 backdrop-blur-sm rounded-full text-gray-400 border border-white hover:text-[#1e3c2c] active:scale-95 transition-all shadow-sm"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
              <Loader2 className="w-8 h-8 text-[#5f8c73] animate-spin" />
              <p className="text-sm font-bold text-[#5f8c73]/60 tracking-widest uppercase">
                Buscando registos...
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              
              <div className="bg-white/80 backdrop-blur-xl border border-white rounded-[32px] p-6 shadow-sm space-y-5">
                <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#fdeee4] to-[#f4d7c3] flex items-center justify-center text-[#c78255]">
                      <Sun className="w-5 h-5" strokeWidth={2.5} />
                    </div>
                    <h3 className="font-bold text-gray-800 tracking-wide">
                      Rotina da Manhã
                    </h3>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {!readOnly && onEditAction && (
                      <button 
                        onClick={() => onEditAction('diurna', morningProducts, morningRoutine?.id, currentDate, morningNotes)}
                        className="p-2 text-gray-400 hover:text-[#c78255] transition-colors rounded-full hover:bg-orange-50 active:scale-95"
                        title={morningProducts.length > 0 ? "Editar Rotina da Manhã" : "Adicionar Rotina da Manhã"}
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap justify-center gap-4 w-full">
                  {morningProducts.length > 0 ? (
                    morningProducts.map((item: Product) => {
                      const freshProduct = (allProducts || []).find(p => p.id === item.id) || item;

                      return (
                        <div
                          key={freshProduct.id}
                          className="relative flex flex-col items-center justify-center rounded-full shadow-sm border border-[#8ec5a0]/30 w-[100px] h-[100px] overflow-hidden shrink-0 animate-in zoom-in bg-[#eef4f0]"
                        >
                          {freshProduct.image_url ? (
                            <Image 
                              src={freshProduct.image_url} 
                              alt={freshProduct.name} 
                              fill
                              sizes="100px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="relative z-10 flex flex-col items-center justify-center text-center w-full px-2">
                              <span className="text-[8px] font-black text-[#5a9e74] uppercase tracking-wider truncate w-full">
                                {freshProduct.brand}
                              </span>
                              <span className="text-[10px] font-bold text-[#1e3c2c] leading-tight line-clamp-2 w-full mt-0.5">
                                {freshProduct.name}
                              </span>
                            </div>
                          )}
                        </div>
                      )
                    })
                  ) : (
                    <div className="flex flex-col items-center justify-center py-4 text-gray-400 w-full text-center">
                      <p className="text-sm font-medium">Nenhum produto registado.</p>
                      {!readOnly && onEditAction && (
                        <p className="text-[10px] mt-1 tracking-wide uppercase text-gray-300">Clique no lápis para adicionar</p>
                      )}
                    </div>
                  )}
                </div>

                {morningNotes && (
                  <div className="rounded-3xl border border-[#f0d7c4] bg-[#fff8f1] p-4 text-sm text-[#8a5b3d] leading-relaxed">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#c78255] mb-2">
                      Notas
                    </p>
                    <p className="whitespace-pre-wrap">{morningNotes}</p>
                  </div>
                )}
              </div>

              <div className="bg-white/80 backdrop-blur-xl border border-white rounded-[32px] p-6 shadow-sm space-y-5">
                <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#f0f2fb] to-[#e1e6f7] flex items-center justify-center text-[#8695c5]">
                      <Moon className="w-5 h-5" strokeWidth={2.5} />
                    </div>
                    <h3 className="font-bold text-gray-800 tracking-wide">
                      Rotina da Noite
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    {!readOnly && onEditAction && (
                      <button 
                        onClick={() => onEditAction('noturna', eveningProducts, eveningRoutine?.id, currentDate, eveningNotes)}
                        className="p-2 text-gray-400 hover:text-[#8695c5] transition-colors rounded-full hover:bg-indigo-50 active:scale-95"
                        title={eveningProducts.length > 0 ? "Editar Rotina da Noite" : "Adicionar Rotina da Noite"}
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap justify-center gap-4 w-full">
                  {eveningProducts.length > 0 ? (
                    eveningProducts.map((item: Product) => {
                      const freshProduct = (allProducts || []).find(p => p.id === item.id) || item;

                      return (
                        <div
                          key={freshProduct.id}
                          className="relative flex flex-col items-center justify-center rounded-full shadow-sm border border-[#8ec5a0]/30 w-[100px] h-[100px] overflow-hidden shrink-0 animate-in zoom-in bg-[#eef4f0]"
                        >
                          {freshProduct.image_url ? (
                            <Image 
                              src={freshProduct.image_url} 
                              alt={freshProduct.name} 
                              fill
                              sizes="100px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="relative z-10 flex flex-col items-center justify-center text-center w-full px-2">
                              <span className="text-[8px] font-black text-[#5a9e74] uppercase tracking-wider truncate w-full">
                                {freshProduct.brand}
                              </span>
                              <span className="text-[10px] font-bold text-[#1e3c2c] leading-tight line-clamp-2 w-full mt-0.5">
                                {freshProduct.name}
                              </span>
                            </div>
                          )}
                        </div>
                      )
                    })
                  ) : (
                    <div className="flex flex-col items-center justify-center py-4 text-gray-400 w-full text-center">
                      <p className="text-sm font-medium">Nenhum produto registado.</p>
                      {!readOnly && onEditAction && (
                        <p className="text-[10px] mt-1 tracking-wide uppercase text-gray-300">Clique no lápis para adicionar</p>
                      )}
                    </div>
                  )}
                </div>

                {eveningNotes && (
                  <div className="rounded-3xl border border-[#dde4fb] bg-[#f7f8ff] p-4 text-sm text-[#5f6c9c] leading-relaxed">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#8695c5] mb-2">
                      Notas
                    </p>
                    <p className="whitespace-pre-wrap">{eveningNotes}</p>
                  </div>
                )}
              </div>

            </div>
          )}
        </div>
      </div>
    </div>
  )
}
