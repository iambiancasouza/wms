'use client'

import { useEffect, useId, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  AlertCircle,
  Camera,
  Check,
  Loader2,
  Moon,
  ScanLine,
  Sun
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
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
  usage_frequency: 'am' | 'pm' | 'both'
  status: 'closed' | 'open'
  photo: File | null
}

const USAGE_OPTIONS = [
  { id: 'am', label: 'Manhã', icon: Sun },
  { id: 'both', label: 'Ambos', icon: null },
  { id: 'pm', label: 'Noite', icon: Moon }
] as const

const STATUS_OPTIONS = [
  { id: 'closed', label: 'Fechado' },
  { id: 'open', label: 'Em uso' }
] as const

const FIELD_CLASS =
  'w-full h-11 rounded-xl border border-gray-200 bg-gray-50/50 px-3 text-sm text-gray-700 focus:ring-2 focus:ring-[#3a6b4d] outline-none'
const LABEL_CLASS =
  'block text-[#3a6b4d] text-xs font-semibold uppercase tracking-wider pl-1 mb-1'

interface Props {
  draft: ScanDraft
  isSaving: boolean
  onCloseAction: () => void
  onSaveAction: (values: ScanResultValues, scanAnother: boolean) => void
}

// Resultado do scanner, sem sair da tela da câmera. Produto achado já vem
// preenchido; código desconhecido ou foto do rótulo pedem só nome e marca.
// Em todos os casos a pessoa diz quando usa e se já abriu
export function ScanResultSheet({
  draft,
  isSaving,
  onCloseAction,
  onSaveAction
}: Props) {
  const titleId = useId()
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
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', handleKey)
    }
  }, [onCloseAction])

  const canSave = values.name.trim() !== '' && !isSaving
  const isUnknownBarcode = Boolean(draft.barcode) && !draft.found

  const handlePhoto = (event: React.ChangeEvent<HTMLInputElement>) => {
    const photo = event.target.files?.[0]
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
      className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center sm:p-4 glass-overlay animate-in fade-in duration-300"
      onClick={onCloseAction}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative w-full max-w-md max-h-[calc(100dvh-24px)] overflow-y-auto rounded-t-[32px] sm:rounded-[32px] bg-white text-[#1f2a22] shadow-2xl border border-white/60 ring-1 ring-black/5 animate-in slide-in-from-bottom-8 duration-300"
        onClick={event => event.stopPropagation()}
      >
        <div className="px-6 pt-6 pb-5 flex gap-4 items-center bg-[radial-gradient(ellipse_at_top,rgba(142,197,160,0.28)_0%,rgba(240,245,237,0.6)_45%,#ffffff_100%)]">
          <label className="relative shrink-0 w-24 h-24 rounded-[24px] overflow-hidden flex flex-col items-center justify-center gap-1 cursor-pointer text-[#3a6b4d] bg-[linear-gradient(145deg,rgba(142,197,160,0.35),rgba(255,255,255,0.85))] ring-4 ring-white shadow-[0_12px_24px_-10px_rgba(31,61,45,0.45)] active:scale-95 transition-transform">
            {photoPreview ? (
              <Image
                src={photoPreview}
                alt={values.name || 'Foto do produto'}
                fill
                sizes="96px"
                className="object-cover bg-white"
              />
            ) : (
              <>
                <Camera className="w-7 h-7" aria-hidden="true" />
                <span className="text-[11px] font-semibold">Adicionar foto</span>
              </>
            )}
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handlePhoto}
              aria-label={photoPreview ? 'Trocar foto' : 'Adicionar foto'}
              className="sr-only"
            />
          </label>
          <div className="min-w-0">
            {draft.found ? (
              <p className="inline-flex items-center gap-1 h-6 px-2.5 rounded-full bg-[#dcebe1] text-[11px] font-bold text-[#2f5a40]">
                <Check className="w-3 h-3" aria-hidden="true" />
                Encontrado
              </p>
            ) : (
              <p className="inline-flex items-center h-6 px-2.5 rounded-full bg-[#f0f5ed] text-[11px] font-bold text-[#2f5a40]">
                {draft.barcode ? 'Código novo' : 'Foto do rótulo'}
              </p>
            )}
            <h2
              id={titleId}
              className="mt-1.5 text-lg font-bold text-[#3a6b4d] font-poppins leading-tight line-clamp-2"
            >
              {values.name.trim() || 'Confira os dados'}
            </h2>
            {values.brand.trim() && (
              <p className="mt-0.5 text-xs text-gray-500">{values.brand}</p>
            )}
          </div>
        </div>

        <form
          className="px-6 pb-6 space-y-4"
          onSubmit={event => {
            event.preventDefault()
            save(false)
          }}
        >
          {isUnknownBarcode && (
            <div className="flex gap-2.5 items-start p-3 rounded-2xl bg-[#fff7e8] border border-[#f1dfb8]">
              <AlertCircle
                className="w-4 h-4 shrink-0 mt-0.5 text-[#8a5a12]"
                aria-hidden="true"
              />
              <p className="text-xs leading-relaxed text-[#6b4610]">
                Esse código ainda não está no catálogo. Preencha nome e marca: na
                próxima leitura ele já é reconhecido.
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <label className="col-span-2">
              <span className={LABEL_CLASS}>Nome</span>
              <input
                value={values.name}
                onChange={event => setValues({ ...values, name: event.target.value })}
                required
                autoFocus={!draft.found}
                placeholder="Ex: Gel de Limpeza"
                className={FIELD_CLASS}
              />
            </label>
            <label>
              <span className={LABEL_CLASS}>Marca</span>
              <input
                value={values.brand}
                onChange={event => setValues({ ...values, brand: event.target.value })}
                placeholder="Ex: CeraVe"
                className={FIELD_CLASS}
              />
            </label>
            <label>
              <span className={LABEL_CLASS}>Categoria</span>
              <select
                value={values.category}
                onChange={event =>
                  setValues({ ...values, category: event.target.value })
                }
                className={cn(FIELD_CLASS, 'appearance-none')}
              >
                {PRODUCT_CATEGORIES.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div>
            <span className={LABEL_CLASS} id={`${titleId}-usage`}>
              Quando você usa
            </span>
            <div
              role="group"
              aria-labelledby={`${titleId}-usage`}
              className="flex p-1 bg-gray-100/80 rounded-full border border-gray-200/50"
            >
              {USAGE_OPTIONS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={values.usage_frequency === id}
                  onClick={() => setValues({ ...values, usage_frequency: id })}
                  className={cn(
                    'flex-1 h-10 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all duration-200',
                    values.usage_frequency === id
                      ? 'bg-white text-[#3a6b4d] shadow-sm'
                      : 'text-gray-500 hover:text-gray-700'
                  )}
                >
                  {Icon ? (
                    <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <span className="flex -space-x-0.5" aria-hidden="true">
                      <Sun className="w-3 h-3" />
                      <Moon className="w-3 h-3" />
                    </span>
                  )}
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className={LABEL_CLASS} id={`${titleId}-status`}>
              Estado
            </span>
            <div
              role="group"
              aria-labelledby={`${titleId}-status`}
              className="flex p-1 bg-gray-100/80 rounded-full border border-gray-200/50"
            >
              {STATUS_OPTIONS.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={values.status === id}
                  onClick={() => setValues({ ...values, status: id })}
                  className={cn(
                    'flex-1 h-10 rounded-full text-xs font-bold transition-all duration-200',
                    values.status === id
                      ? 'bg-white text-[#3a6b4d] shadow-sm'
                      : 'text-gray-500 hover:text-gray-700'
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
            {values.status === 'open' && (
              <p className="mt-1.5 pl-1 text-[11px] text-gray-500">
                A data de abertura fica como hoje.
              </p>
            )}
          </div>

          <div className="pt-1 space-y-2.5">
            <Button
              type="submit"
              variant="primary"
              disabled={!canSave}
              className="w-full h-12"
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                'Salvar na coleção'
              )}
            </Button>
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
              className="block py-2 text-center text-xs font-semibold text-[#3a6b4d] underline underline-offset-4"
            >
              Adicionar preço, validade e notas
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
