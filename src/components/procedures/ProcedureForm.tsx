'use client'

import { useState, type FormEvent, type ReactNode } from 'react'
import { Calendar, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  getProcedureType,
  OTHER_PROCEDURE,
  PROCEDURE_TYPES
} from '@/lib/procedure'
import { maskPrice } from '@/lib/price'
import type { ProcedureFormData } from '@/types/procedure'

interface Props {
  initialData: ProcedureFormData
  isSaving: boolean
  submitLabel: string
  onCancelAction: () => void
  onSubmitAction: (data: ProcedureFormData) => void
  children?: ReactNode
}

const LABEL_CLASS =
  'text-[#3a6b4d] text-xs font-semibold uppercase tracking-wider pl-1'
const INPUT_CLASS =
  'rounded-xl border-gray-200 bg-gray-50/20 h-11 text-sm w-full focus-visible:ring-[#3a6b4d]'

export function ProcedureForm({
  initialData,
  isSaving,
  submitLabel,
  onCancelAction,
  onSubmitAction,
  children
}: Props) {
  const [form, setForm] = useState<ProcedureFormData>(initialData)
  const [type, setType] = useState(() => getProcedureType(initialData.name))
  const [error, setError] = useState<string | null>(null)

  const update = (changes: Partial<ProcedureFormData>) => {
    setForm(current => ({ ...current, ...changes }))
    setError(null)
  }

  const handleTypeChange = (value: string) => {
    setType(value)
    update({ name: value === OTHER_PROCEDURE ? '' : value })
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!form.name.trim()) {
      setError(
        type === OTHER_PROCEDURE
          ? 'Informe qual é o procedimento.'
          : 'Selecione o procedimento.'
      )
      return
    }
    if (form.date && form.nextSession && form.nextSession < form.date) {
      setError('A próxima sessão não pode ser antes da data do procedimento.')
      return
    }
    onSubmitAction(form)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-3">
        <div className="space-y-1">
          <Label htmlFor="procedure-type" className={LABEL_CLASS}>
            Procedimento
          </Label>
          <select
            id="procedure-type"
            value={type}
            onChange={event => handleTypeChange(event.target.value)}
            className="flex h-12 w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3 py-2 text-sm focus:ring-2 focus:ring-[#3a6b4d] outline-none appearance-none text-gray-600"
          >
            <option value="" disabled>
              Selecione o procedimento
            </option>
            {PROCEDURE_TYPES.map(option => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        {type === OTHER_PROCEDURE && (
          <div className="space-y-1">
            <Label htmlFor="procedure-custom-name" className={LABEL_CLASS}>
              Qual procedimento?
            </Label>
            <Input
              id="procedure-custom-name"
              value={form.name}
              onChange={event => update({ name: event.target.value })}
              placeholder="Ex: Jato de plasma"
              className={INPUT_CLASS}
              autoFocus
            />
          </div>
        )}

        <div className="space-y-1">
          <Label htmlFor="procedure-professional" className={LABEL_CLASS}>
            Profissional / clínica
          </Label>
          <Input
            id="procedure-professional"
            value={form.professional}
            onChange={event => update({ professional: event.target.value })}
            placeholder="Ex: Dra. Ana · Clínica Bem-Estar"
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {(
          [
            ['date', 'procedure-date', 'Data'],
            ['nextSession', 'procedure-next', 'Próxima sessão']
          ] as const
        ).map(([field, id, label]) => (
          <div key={field} className="space-y-1 relative">
            <Label htmlFor={id} className={LABEL_CLASS}>
              {label}
            </Label>
            <div className="relative w-full">
              <Input
                id={id}
                type="date"
                value={form[field]}
                onChange={event => update({ [field]: event.target.value })}
                className="rounded-xl border-gray-200 bg-gray-50/50 h-12 text-xs pl-10 w-full appearance-none focus-visible:ring-[#3a6b4d]"
              />
              <Calendar className="absolute left-3 top-4 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-1">
        <Label htmlFor="procedure-price" className={LABEL_CLASS}>
          Valor pago
        </Label>
        <div className="relative">
          <Input
            id="procedure-price"
            type="text"
            inputMode="numeric"
            placeholder="R$ 0,00"
            value={form.price}
            onChange={event => update({ price: maskPrice(event.target.value) })}
            className="rounded-xl border-gray-200 bg-gray-50/50 h-12 text-sm px-4 w-full focus-visible:ring-[#3a6b4d]"
          />
        </div>
      </div>

      <div className="space-y-1">
        <Label htmlFor="procedure-notes" className={LABEL_CLASS}>
          Observações e cuidados pós
        </Label>
        <textarea
          id="procedure-notes"
          value={form.notes}
          onChange={event => update({ notes: event.target.value })}
          placeholder="Ex: evitar sol por 7 dias, pausar ácidos…"
          className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-4 text-sm focus:ring-2 focus:ring-[#3a6b4d] outline-none min-h-[100px] resize-none text-gray-700 placeholder:text-gray-400 transition-all"
        />
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-red-600">
          {error}
        </p>
      )}

      <div className="pt-2 flex flex-col-reverse gap-3 min-[360px]:flex-row">
        <Button
          type="button"
          variant="glass"
          className="w-full min-[360px]:w-auto min-[360px]:flex-1 h-12"
          onClick={onCancelAction}
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          variant="primary"
          className="w-full min-[360px]:w-auto min-[360px]:flex-[2] h-12"
          disabled={isSaving}
        >
          {isSaving ? <Loader2 className="animate-spin h-5 w-5" /> : submitLabel}
        </Button>
      </div>

      {children}
    </form>
  )
}
