'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ChevronLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { StaticLeaves } from '@/components/layout/staticLeaves'
import { ProcedureForm } from '@/components/procedures/ProcedureForm'
import { useAuth } from '@/providers/UserAuthProvider'
import { showToast } from '@/providers/ToasterProvider'
import { createProcedure } from '@/services/procedure.service'
import { EMPTY_PROCEDURE_FORM } from '@/lib/procedure'
import type { ProcedureFormData } from '@/types/procedure'

const PROCEDURES_PATH = '/collection/procedures'

export default function NewProcedurePage() {
  const router = useRouter()
  const { user } = useAuth()
  const [isSaving, setIsSaving] = useState(false)

  const handleSubmit = async (data: ProcedureFormData) => {
    if (!user) {
      showToast.error('Entre na sua conta para salvar.')
      return
    }
    setIsSaving(true)
    try {
      await createProcedure(user.id, data)
      showToast.success('Procedimento salvo!')
      router.push(PROCEDURES_PATH)
    } catch (error) {
      console.error('Erro ao salvar procedimento:', error)
      showToast.error('Não foi possível salvar o procedimento.')
      setIsSaving(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-3 max-w-lg relative">
      <StaticLeaves />

      <div className="flex items-center gap-2 mb-6 relative z-10">
        <Link href={PROCEDURES_PATH}>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Voltar para procedimentos"
            className="rounded-full hover:bg-white/50 -ml-2"
          >
            <ChevronLeft className="w-6 h-6 text-[#3a6b4d]" />
          </Button>
        </Link>
        <h1 className="text-xl font-bold text-[#3a6b4d]">Novo Procedimento</h1>
      </div>

      <div className="bg-white/80 backdrop-blur-md rounded-3xl p-6 shadow-lg border border-white/60 relative z-10">
        <ProcedureForm
          initialData={EMPTY_PROCEDURE_FORM}
          isSaving={isSaving}
          submitLabel="Salvar Procedimento"
          onCancelAction={() => router.push(PROCEDURES_PATH)}
          onSubmitAction={handleSubmit}
        />
      </div>
    </div>
  )
}
