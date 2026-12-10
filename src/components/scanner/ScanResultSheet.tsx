'use client'

import { useEffect, useId, useRef, useState } from 'react'
import Link from 'next/link'
import { Check, Loader2, PencilLine, ScanLine } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { StaticLeaves } from '@/components/layout/staticLeaves'
import {
  CoverHeader,
  FieldLabel,
  FIELD_CLASS,
  FORM_CARD_CLASS,
  SELECT_CLASS,
  SourceHeader,
  StatusToggle,
  UsagePicker,
  type ProductStatus,
  type UsageFrequency
} from '@/components/collection/ProductFormFields'
import { DEFAULT_PRODUCT_CATEGORY, PRODUCT_CATEGORIES } from '@/lib/category'
import { setPendingPhoto } from '@/lib/pending-photo'

// O que o scanner sabe do produto antes da pessoa conferir
export interface ScanDraft {
  barcode: string | null
  // true: veio do catálogo ou das bases externas
  found: boolean
  name: string
  brand: string
  category: string | null
  // Foto do catálogo (já no Storage)
  imageUrl: string | null
  // Foto tirada na hora ou escolhida na galeria
  photo: File | null
}

export interface ScanResultValues {
  name: string
  brand: string
  category: string
  usage_frequency: UsageFrequency
  status: ProductStatus
  photo: File | null
}

interface Props {
  draft: ScanDraft
  isSaving: boolean
  onCloseAction: () => void
  onSaveAction: (values: ScanResultValues, scanAnother: boolean) => void
}

// Resultado do scanner, por cima da câmera e com a cara do formulário de
// cadastro. Produto achado já vem preenchido; código desconhecido ou cadastro
// à mão pedem só nome e marca. Em todos os casos a pessoa diz quando usa e se
// já abriu
export function ScanResultSheet({
  draft,
  isSaving,
  onCloseAction,
  onSaveAction
}: Props) {
  const titleId = useId()
  const photoInputRef = useRef<HTMLInputElement>(null)
  const [values, setValues] = useState<ScanResultValues>({
    name: draft.name,
    brand: draft.brand,
    category: draft.category ?? DEFAULT_PRODUCT_CATEGORY,
    usage_frequency: 'both',
    status: 'closed',
    photo: draft.photo
  })
  const [photoPreview, setPhotoPreview] = useState(() =>
    draft.photo ? URL.createObjectURL(draft.photo) : draft.imageUrl
  )

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseAction()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onCloseAction])

  const canSave = values.name.trim() !== '' && !isSaving

  const source = draft.found
    ? {
        icon: Check,
        title: 'Encontrado pelo código',
        text: 'Confira os dados. Toque na câmera para trocar a foto.'
      }
    : draft.barcode
      ? {
          icon: ScanLine,
          title: 'Código novo',
          text: 'Ainda não está no catálogo. Preencha nome e marca: na próxima leitura ele já é reconhecido.'
        }
      : {
          icon: PencilLine,
          title: 'Cadastro manual',
          text: 'Preencha nome e marca. Toque na câmera para adicionar uma foto.'
        }

  const handlePhoto = (event: React.ChangeEvent<HTMLInputElement>) => {
    const photo = event.target.files?.[0]
    event.target.value = ''
    if (!photo) return
    setValues(current => ({ ...current, photo }))
    setPhotoPreview(URL.createObjectURL(photo))
  }

  // O formulário completo recebe o que já foi conferido aqui
  const detailsParams = new URLSearchParams({
    name: values.name,
    brand: values.brand,
    category: values.category
  })
  if (draft.barcode) detailsParams.set('barcode', draft.barcode)
  if (values.photo) detailsParams.set('photo', '1')
  else if (draft.imageUrl) detailsParams.set('image', draft.imageUrl)

  const save = (scanAnother: boolean) => {
    if (canSave) onSaveAction(values, scanAnother)
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-[110] overflow-y-auto bg-[#f0f5ed] text-[#1f2a22] font-sans animate-in fade-in duration-300"
    >
      <div className="relative min-h-full max-w-lg mx-auto px-4 pt-[calc(env(safe-area-inset-top)+24px)] pb-[max(24px,env(safe-area-inset-bottom))]">
        <StaticLeaves />
        <SourceHeader id={titleId} icon={source.icon}>
          {source.title}
        </SourceHeader>

        <div className={FORM_CARD_CLASS}>
          <form
            className="space-y-6"
            onSubmit={event => {
              event.preventDefault()
              save(false)
            }}
          >
            <CoverHeader
              imageUrl={photoPreview}
              onPickPhotoAction={() => photoInputRef.current?.click()}
              text={source.text}
            />
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handlePhoto}
              className="hidden"
            />

            <div className="space-y-3">
              <div className="space-y-1">
                <FieldLabel htmlFor={`${titleId}-name`}>
                  Nome
                </FieldLabel>
                <Input
                  id={`${titleId}-name`}
                  value={values.name}
                  onChange={event => setValues({ ...values, name: event.target.value })}
                  required
                  autoFocus={!draft.found}
                  placeholder="Ex: Gel de Limpeza"
                  className={FIELD_CLASS}
                />
              </div>
              <div className="space-y-1">
                <FieldLabel htmlFor={`${titleId}-brand`}>
                  Marca
                </FieldLabel>
                <Input
                  id={`${titleId}-brand`}
                  value={values.brand}
                  onChange={event => setValues({ ...values, brand: event.target.value })}
                  placeholder="Ex: CeraVe"
                  className={FIELD_CLASS}
                />
              </div>
            </div>

            <div className="flex gap-4 items-end">
              <div className="space-y-1 flex-[1.5]">
                <FieldLabel htmlFor={`${titleId}-category`}>
                  Categoria
                </FieldLabel>
                <select
                  id={`${titleId}-category`}
                  value={values.category}
                  onChange={event => setValues({ ...values, category: event.target.value })}
                  className={SELECT_CLASS}
                >
                  {PRODUCT_CATEGORIES.map(category => (
                    <option key={category.id} value={category.id}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1 flex-1 min-w-fit">
                <Label className="text-[#3a6b4d] text-xs font-semibold uppercase pl-1 text-center block mb-1">
                  Uso
                </Label>
                <UsagePicker
                  value={values.usage_frequency}
                  onChangeAction={usage_frequency => setValues({ ...values, usage_frequency })}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-[#3a6b4d] text-xs font-semibold uppercase tracking-wider pl-1">
                Estado Inicial
              </Label>
              <StatusToggle
                value={values.status}
                onChangeAction={status => setValues({ ...values, status })}
              />
              {values.status === 'open' && (
                <p className="pl-1 text-[11px] text-gray-500">
                  A data de abertura fica como hoje.
                </p>
              )}
            </div>

            <div className="pt-2 space-y-3">
              <div className="flex flex-col-reverse gap-3 min-[360px]:flex-row">
                <Button
                  type="button"
                  variant="glass"
                  disabled={isSaving}
                  onClick={onCloseAction}
                  className="w-full min-[360px]:flex-1 h-12"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={!canSave}
                  className="w-full min-[360px]:w-auto min-[360px]:flex-[2] h-12"
                >
                  {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Salvar Produto'}
                </Button>
              </div>
              <Button
                type="button"
                variant="glass"
                disabled={!canSave}
                onClick={() => save(true)}
                className="w-full h-11 text-xs gap-2"
              >
                <ScanLine className="w-4 h-4" aria-hidden="true" />
                Salvar e escanear outro
              </Button>
              <Link
                href={`/collection/newProduct?${detailsParams.toString()}`}
                onClick={() => {
                  if (values.photo) setPendingPhoto(values.photo)
                }}
                className="block py-1 text-center text-xs font-semibold text-[#3a6b4d] underline underline-offset-4"
              >
                Adicionar preço, validade e notas
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
