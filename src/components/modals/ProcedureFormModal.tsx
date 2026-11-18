'use client'

import { useEffect } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ProcedureForm } from '@/components/procedures/ProcedureForm'
import type { ProcedureFormData } from '@/types/procedure'

interface Props {
  initialData: ProcedureFormData
  isSaving: boolean
  onCloseAction: () => void
  onSubmitAction: (data: ProcedureFormData) => void
}

export function ProcedureFormModal({
  initialData,
  isSaving,
  onCloseAction,
  onSubmitAction
}: Props) {
  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [])

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 glass-overlay animate-in fade-in duration-300">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="procedure-form-title"
        className="bg-white/90 backdrop-blur-xl rounded-[32px] w-full max-w-lg shadow-2xl border border-gray-100 relative flex flex-col h-[85dvh] max-h-[85dvh]"
      >
        <div className="flex items-center justify-between px-6 py-3 border-b-2 border-gray-100 rounded-t-[32px] shrink-0">
          <h2
            id="procedure-form-title"
            className="text-xl font-bold text-[#3a6b4d] font-poppins"
          >
            Editar Procedimento
          </h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={onCloseAction}
            aria-label="Fechar"
            className="rounded-full hover:bg-gray-100 h-8 w-8 text-gray-500"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="p-6 overflow-y-auto custom-scrollbar">
          <ProcedureForm
            initialData={initialData}
            isSaving={isSaving}
            submitLabel="Salvar Alterações"
            onCancelAction={onCloseAction}
            onSubmitAction={onSubmitAction}
          />
        </div>
      </div>
    </div>
  )
}
