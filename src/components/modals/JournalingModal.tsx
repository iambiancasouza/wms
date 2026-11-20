'use client'

import { useState } from 'react'
import { createPortal } from 'react-dom'
import {
  X,
  Plus,
  Check,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Play
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { format, isToday, addDays, subDays } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { useSaveRoutine } from '@/hooks/useSaveRoutine'
import { Product } from '@/types/db'
import { StaticLeaves } from '@/components/layout/staticLeaves'
import { normalizeCategoryKey } from '@/lib/category'
import { RoutineProductGrid } from '@/components/routines/RoutineProductGrid'

const Categories = [
  { id: 'limpeza', label: 'Limpeza' },
  { id: 'tonico', label: 'Tônico/Essence' },
  { id: 'antioxidante', label: 'Antioxidante' },
  { id: 'tratamento', label: 'Tratamento/Slow-aging' },
  { id: 'tretinoina', label: 'Tretinoína' },
  { id: 'acido_azelaico', label: 'Ácido azeláico' },
  { id: 'hidratacao', label: 'Hidratante' },
  { id: 'barreira', label: 'Barreira/Reparador' },
  { id: 'olhos', label: 'Área dos olhos' },
  { id: 'labios', label: 'Labial' },
  { id: 'protecao', label: 'Protetor' },
  { id: 'mascara', label: 'Máscara' },
  { id: 'corporal', label: 'Corporal' },
  { id: 'beauty_tech', label: 'Beauty tech device' }
]

const formatDayOfWeek = (date: Date) => {
  const day = format(date, 'EEEE', { locale: ptBR })
  return day.charAt(0).toUpperCase() + day.slice(1)
}

interface JournalingModalProps {
  period: 'diurna' | 'noturna'
  onCloseAction: () => void
  onSavedAction?: () => Promise<void> | void
  products: Product[]
  initialSelectedProducts?: Product[]
  initialNotes?: string
  date?: Date
  targetDate?: Date
  routineId?: string
  onNavigateDateAction: (date: Date) => void
}

interface JournalingModalContentProps extends JournalingModalProps {
  direction: 'left' | 'right'
  handlePrev: () => void
  handleNext: () => void
  activeDate: Date
}

export function JournalingModal(props: JournalingModalProps) {
  const [direction, setDirection] = useState<'left' | 'right'>('right')
  const activeDate = props.targetDate || props.date || new Date()

  const handlePrev = () => {
    setDirection('left')
    props.onNavigateDateAction(subDays(activeDate, 1))
  }

  const handleNext = () => {
    setDirection('right')
    props.onNavigateDateAction(addDays(activeDate, 1))
  }

  return (
    <div className="fixed inset-0 z-[110] bg-[#f0f5ed] animate-in slide-in-from-bottom duration-500 overflow-y-auto no-scrollbar">
      <div className="fixed inset-0 pointer-events-none z-0">
        <StaticLeaves />
      </div>

      <div className="relative z-10 w-full min-h-full p-4 md:p-6 pb-6 md:pb-10 pt-[calc(env(safe-area-inset-top)+1.5rem)] md:pt-[calc(env(safe-area-inset-top)+2.5rem)]">
        <div className="w-full max-w-2xl mx-auto bg-white/60 backdrop-blur-md border border-white/80 shadow-[0_8px_30px_rgb(0,0,0,0.06)] rounded-[32px] min-[360px]:rounded-[40px] p-5 min-[360px]:p-6 md:p-8 flex flex-col h-auto min-h-[85vh] relative overflow-hidden">
          <button
            onClick={props.onCloseAction}
            className="absolute top-5 right-5 min-[360px]:top-6 min-[360px]:right-6 md:top-8 md:right-8 z-20 p-2.5 min-[360px]:p-3 bg-white/70 backdrop-blur-sm rounded-full text-gray-400 border border-white hover:bg-white active:scale-95 transition-all shadow-sm"
          >
            <X className="w-5 h-5" />
          </button>

          <JournalingModalContent
            key={activeDate.toISOString()}
            direction={direction}
            handlePrev={handlePrev}
            handleNext={handleNext}
            activeDate={activeDate}
            {...props}
          />
        </div>
      </div>
    </div>
  )
}

function JournalingModalContent({
  direction,
  handlePrev,
  handleNext,
  activeDate,
  ...props
}: JournalingModalContentProps) {
  const { saveRoutine, isSaving } = useSaveRoutine()
  const [selectedCategory, setSelectedCategory] = useState<string>('limpeza')
  const [notes, setNotes] = useState<string>(props.initialNotes || '')

  const [routineItems, setRoutineItems] = useState<Product[]>(
    props.initialSelectedProducts || []
  )

  const isEditingToday = isToday(activeDate)
  const isEditingMode = !!props.routineId

  const modalTitle = isEditingMode
    ? 'Editar rotina'
    : isEditingToday
      ? 'Rotina de hoje'
      : 'Registrar rotina'

  const filteredProducts = props.products.filter(
    (p: Product) =>
      normalizeCategoryKey(p.category) === normalizeCategoryKey(selectedCategory)
  )

  // Produto pausado pede confirmação antes de entrar; o status só volta para
  // "Em uso" quando a rotina é salva, então adicionar e tirar não muda nada
  const [pendingPaused, setPendingPaused] = useState<Product | null>(null)

  const handleProductClick = (product: Product) => {
    const isInRoutine = routineItems.some(item => item.id === product.id)
    if (product.status === 'paused' && !isInRoutine) {
      setPendingPaused(product)
      return
    }
    toggleProductSelection(product)
  }

  const confirmPausedProduct = () => {
    if (pendingPaused) toggleProductSelection(pendingPaused)
    setPendingPaused(null)
  }

  const toggleProductSelection = (product: Product) => {
    setRoutineItems(prev => {
      const isSelected = prev.some(item => item.id === product.id)
      if (isSelected) {
        return prev.filter(item => item.id !== product.id)
      } else {
        return [...prev, product]
      }
    })
  }

  const handleSave = () => {
    const sanitizedItems = routineItems.map(item => ({
      id: item.id,
      name: item.name,
      brand: item.brand,
      category: item.category,
      image_url: item.image_url
    })) as Product[]

    void saveRoutine(
      props.period,
      sanitizedItems,
      activeDate,
      async () => {
        try {
          await props.onSavedAction?.()
        } catch (error) {
          console.error('Erro ao atualizar dados após salvar rotina:', error)
        } finally {
          props.onCloseAction()
        }
      },
      props.routineId,
      notes
    )
  }

  return (
    <div
      className={`flex flex-col flex-1 space-y-8 animate-in fade-in duration-300 ${
        direction === 'right' ? 'slide-in-from-right-8' : 'slide-in-from-left-8'
      }`}
    >
      <div className="flex justify-between items-start">
        <div className="min-w-0 space-y-2">
          <h2 className="pr-12 text-xl font-bold text-[#3a6b4d] font-poppins">
            {modalTitle}
          </h2>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrev}
              className="p-1 rounded-full hover:bg-white/60 text-[#5f8c73] transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <p className="text-[#5f8c73] text-[10px] font-bold uppercase whitespace-nowrap tracking-[0.04em] min-[360px]:tracking-[0.1em] flex items-center">
              {formatDayOfWeek(activeDate)},{' '}
              {format(activeDate, "dd 'de' MMMM", { locale: ptBR })}
            </p>

            <button
              onClick={handleNext}
              className="p-1 rounded-full hover:bg-white/60 text-[#5f8c73] transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="w-full">
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
          {Categories.map(cat => {
            const isSelected = selectedCategory === cat.id
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-6 py-3 rounded-full text-xs font-bold border transition-all whitespace-nowrap active:scale-95
                  ${
                    isSelected
                      ? 'bg-[#3a6b4d] border-[#3a6b4d] text-white hover:border-gray-200 shadow-sm'
                      : 'bg-transparent border-[#8ec5a0] text-[#3a6b4d] shadow-inner font-black'
                  }`}
              >
                {cat.label}
              </button>
            )
          })}
        </div>
      </div>

      <div className="space-y-4">
        <h4 className="text-[10px] font-black text-[#3a6b4d]/40 uppercase tracking-[0.2em] pl-1">
          Selecione seus produtos
        </h4>

        <div className="flex flex-wrap gap-3 items-center">
          {filteredProducts.length === 0 ? (
            <div className="bg-white/60 border border-white/80 p-6 rounded-2xl text-center w-full">
              <p className="text-gray-400 text-sm">
                Nenhum produto cadastrado nesta categoria.
              </p>
            </div>
          ) : (
            filteredProducts.map((p: Product) => {
              const isItemInRoutine = routineItems.some(
                item => item.id === p.id
              )
              return (
                <button
                  key={p.id}
                  onClick={() => handleProductClick(p)}
                  className={`inline-flex items-center gap-3 px-2.5 py-2 rounded-xl border shadow-md transition-all active:scale-95
                    ${
                      isItemInRoutine
                        ? 'bg-[#3a6b4d]/10 border-[#3a6b4d]/30 text-[#3a6b4d]'
                        : 'bg-white/10 border-white text-gray-700 hover:border-gray-100'
                    }`}
                >
                  <div className="flex flex-col items-start min-w-0">
                    <span className="text-[9px] font-bold text-[#3a6b4d]/60 uppercase tracking-widest truncate">
                      {p.brand}
                      {p.status === 'paused' && (
                        <span className="ml-1.5 text-[#b8770f]">· Pausado</span>
                      )}
                    </span>
                    <p className="font-bold text-xs truncate max-w-[150px]">
                      {p.name}
                    </p>
                  </div>
                  {isItemInRoutine ? (
                    <Check className="w-4 h-4 text-[#3a6b4d]" />
                  ) : (
                    <Plus className="w-4 h-4 text-gray-300" />
                  )}
                </button>
              )
            })
          )}
        </div>
      </div>

      <div className="space-y-4 flex-1">
        <div className="bg-[#f0f5ed]/30 border-2 border-dashed border-[#8ec5a0] rounded-[32px] p-5 min-h-[160px] flex flex-col shadow-inner w-full">
          <RoutineProductGrid products={routineItems} onChangeAction={setRoutineItems} />

          {routineItems.length > 0 && (
            <div className="mt-auto space-y-1 pt-6 text-center text-[10px] font-light tracking-wide text-[#5a9e74]/70">
            <p>
              Para remover um produto, basta clicar sobre ele.
            </p>
            <p className="text-[10px] text-[#5a9e74]/70 text-center font-light tracking-wide">
              Para ordenar, clique, segure e arraste até o local desejado.
            </p>
            </div>
          )}
        </div>
      </div>

      <div className="min-w-0 space-y-2">
        <div className="flex items-center justify-center ">
          <h4 className="text-[10px] font-black text-[#3a6b4d]/40 uppercase tracking-[0.2em]">
            Anotações
          </h4>
        </div>

        <div className="backdrop-blur-sm border border-white/80 rounded-[28px] p-2 shadow-sm">
          <Textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Ex.: retinal apenas na área dos olhos..."
            className="min-h-[120px] resize-none border-[#8ec5a0]/50 focus-visible:ring-[#3a6b4d] bg-white/80 text-sm text-gray-500 placeholder:text-[#5f8c73]/50 rounded-2xl"
          />
        </div>
      </div>

      <div className="pt-4 w-full mt-auto">
        <Button
          onClick={handleSave}
          disabled={isSaving}
          variant="primary"
          className="w-full h-14 text-base gap-3 disabled:opacity-70"
        >
          {isSaving ? (
            <Loader2 className="w-6 h-6 animate-spin" />
          ) : (
            <>
              <Check className="w-6 h-6" />
              {isEditingMode ? 'Salvar Edição' : 'Salvar Rotina'}
            </>
          )}
        </Button>
      </div>

      {pendingPaused &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 glass-overlay animate-in fade-in duration-300"
            onClick={() => setPendingPaused(null)}
          >
            <div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="resume-product-title"
              className="bg-white rounded-[32px] w-full max-w-xs p-6 shadow-2xl border border-white/60 text-center relative ring-1 ring-black/5"
              onClick={event => event.stopPropagation()}
            >
              <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3 ring-1 bg-[#b8770f]/10 ring-[#b8770f]/20">
                <Play className="w-6 h-6 text-[#b8770f] fill-[#b8770f]/20" />
              </div>

              <h3
                id="resume-product-title"
                className="text-xl font-bold text-[#3a6b4d] font-poppins mb-1"
              >
                Voltar a usar?
              </h3>

              <p className="text-gray-500 text-xs mb-5 px-2 leading-relaxed">
                <span className="font-semibold text-gray-600">
                  {pendingPaused.name}
                </span>{' '}
                está pausado. Ao salvar a rotina, ele volta para &quot;Em
                uso&quot;.
              </p>

              <div className="flex gap-3">
                <Button
                  variant="glass"
                  onClick={() => setPendingPaused(null)}
                  className="flex-1 h-10 text-xs"
                >
                  Cancelar
                </Button>
                <Button
                  variant="primary"
                  onClick={confirmPausedProduct}
                  className="flex-1 h-10 text-xs"
                >
                  Adicionar
                </Button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  )
}
