'use client'

import { Suspense, useCallback, useMemo, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Plus, Sparkles } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { ProcedureCard } from '@/components/procedures/ProcedureCard'
import { ProcedureFormModal } from '@/components/modals/ProcedureFormModal'
import { DeleteProcedureModal } from '@/components/modals/DeleteProcedureModal'
import { EMPTY_STATE_GLASS } from '@/components/profile/glass'
import { useAuth } from '@/providers/UserAuthProvider'
import { showToast } from '@/providers/ToasterProvider'
import { useProcedures } from '@/hooks/useProcedures'
import {
  groupByMonth,
  PROCEDURE_STATUS_PARAM,
  toProcedureFilter,
  toProcedureForm,
  withStatus
} from '@/lib/procedure'
import { ScrollTopButton } from '@/components/layout/ScrollTopButton'
import type { Procedure } from '@/types/db'
import type { ProcedureFormData } from '@/types/procedure'

const NEW_PROCEDURE_PATH = '/collection/newProcedure'

function ProceduresContent() {
  const searchParams = useSearchParams()
  const { user } = useAuth()
  const { procedures, isLoading, isSaving, save, remove } = useProcedures(
    user?.id
  )

  const [editing, setEditing] = useState<Procedure | null>(null)
  const [deleting, setDeleting] = useState<Procedure | null>(null)

  const filter = toProcedureFilter(searchParams.get(PROCEDURE_STATUS_PARAM))
  const search = (searchParams.get('q') ?? '').trim().toLowerCase()
  const isFiltered = filter !== 'all' || Boolean(search)

  const items = useMemo(() => withStatus(procedures), [procedures])

  const groups = useMemo(() => {
    const filtered = items.filter(item => {
      if (filter === 'upcoming' && item.status === 'done') return false
      if (filter === 'done' && item.status !== 'done') return false
      if (!search) return true
      return [item.name, item.professional ?? '', item.notes ?? '']
        .join(' ')
        .toLowerCase()
        .includes(search)
    })
    return groupByMonth(filtered)
  }, [filter, items, search])

  const closeForm = () => setEditing(null)
  const closeDelete = useCallback(() => setDeleting(null), [])

  const handleSubmit = async (data: ProcedureFormData) => {
    if (!editing) return
    try {
      await save(data, editing.id)
      showToast.success('Procedimento atualizado!')
      closeForm()
    } catch (error) {
      console.error('Erro ao salvar procedimento:', error)
      showToast.error('Não foi possível salvar o procedimento.')
    }
  }

  const handleDelete = async () => {
    if (!deleting) return
    try {
      await remove(deleting.id)
      showToast.success('Procedimento excluído.')
      closeDelete()
    } catch (error) {
      console.error('Erro ao excluir procedimento:', error)
      showToast.error('Não foi possível excluir o procedimento.')
    }
  }

  return (
    <>
      <div className="relative z-10 container mx-auto px-5 pb-20 mt-4 flex flex-col gap-5">
        {isLoading ? (
          <div className="flex flex-col gap-4">
            {[1, 2, 3].map(item => (
              <div
                key={item}
                className="h-[78px] rounded-[24px] bg-white/50 animate-pulse"
              />
            ))}
          </div>
        ) : procedures.length === 0 && !isFiltered ? (
          <div
            className={`flex flex-col items-center text-center rounded-[28px] px-6 py-10 mt-4 ${EMPTY_STATE_GLASS}`}
          >
            <div className="w-16 h-16 rounded-[22px] flex items-center justify-center mb-4 text-[#3a6b4d] bg-[linear-gradient(145deg,rgba(142,197,160,0.35),rgba(255,255,255,0.8))] shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_6px_14px_rgba(58,107,77,0.1)]">
              <Sparkles className="w-7 h-7" />
            </div>
            <h3 className="font-poppins text-lg font-semibold text-[#2f5a40]">
              Nenhum procedimento ainda
            </h3>
            <p className="text-sm text-[#3a6b4d]/65 max-w-xs mt-1 mb-6">
              Registre seus tratamentos para acompanhar as sessões e os cuidados
              de cada um.
            </p>
            <Link
              href={NEW_PROCEDURE_PATH}
              className={cn(
                buttonVariants({ variant: 'primary' }),
                'h-11 px-8 gap-2'
              )}
            >
              <Plus className="w-4 h-4" />
              Adicionar procedimento
            </Link>
          </div>
        ) : (
          <>
            {groups.length === 0 ? (
              <p className="py-10 text-center text-sm text-[#3a6b4d]/60">
                Nenhum procedimento encontrado.
              </p>
            ) : (
              groups.map(group => (
                <section key={group.key} className="flex flex-col gap-3">
                  <div className="flex items-center gap-3 px-1">
                    <h2 className="shrink-0 text-[11px] font-bold uppercase tracking-[0.14em] text-[#3a6b4d]">
                      {group.label}
                    </h2>
                    <span
                      aria-hidden="true"
                      className="h-px flex-1 bg-gradient-to-r from-[#3a6b4d]/20 to-transparent"
                    />
                    <span className="shrink-0 text-[11px] font-medium text-[#3a6b4d]/55">
                      {group.items.length}{' '}
                      {group.items.length === 1 ? 'sessão' : 'sessões'}
                    </span>
                  </div>
                  {group.items.map(item => (
                    <ProcedureCard
                      key={item.id}
                      procedure={item}
                      onEditAction={setEditing}
                      onDeleteAction={setDeleting}
                    />
                  ))}
                </section>
              ))
            )}
          </>
        )}
      </div>

      {editing && (
        <ProcedureFormModal
          key={editing.id}
          initialData={toProcedureForm(editing)}
          isSaving={isSaving}
          onCloseAction={closeForm}
          onSubmitAction={handleSubmit}
        />
      )}

      {deleting && (
        <DeleteProcedureModal
          procedureName={deleting.name}
          isDeleting={isSaving}
          onCloseAction={closeDelete}
          onConfirmAction={handleDelete}
        />
      )}

      <ScrollTopButton />
    </>
  )
}

export default function ProceduresPage() {
  return (
    <Suspense fallback={null}>
      <ProceduresContent />
    </Suspense>
  )
}
