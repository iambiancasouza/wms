'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Image as ImageIcon,
  Loader2,
  PencilLine,
  X,
  Zap,
  ZapOff
} from 'lucide-react'
import {
  ScanResultSheet,
  type ScanDraft,
  type ScanResultValues
} from '@/components/scanner/ScanResultSheet'
import {
  captureVideoFrame,
  useBarcodeScanner,
  type ScannerStatus
} from '@/hooks/useBarcodeScanner'
import { useAuth } from '@/providers/UserAuthProvider'
import { showToast } from '@/providers/ToasterProvider'
import { contributeToCatalog, lookupBarcode } from '@/services/catalog.service'
import { createProduct } from '@/services/product.service'
import { isValidBarcode, normalizeBarcode } from '@/lib/catalog'
import { formatDateKey, getTodayLocal } from '@/lib/date'
import { cn } from '@/lib/utils'

type Mode = 'barcode' | 'label'
type Phase = 'scanning' | 'looking' | 'found'

const MODES: { id: Mode; label: string }[] = [
  { id: 'barcode', label: 'Código de barras' },
  { id: 'label', label: 'Foto do rótulo' }
]

const HINTS: Record<Mode, string> = {
  barcode: 'Aponte para o código de barras.\nA leitura é automática.',
  label: 'Enquadre a frente do produto.\nA foto vira a capa do produto.'
}

const STATUS_MESSAGES: Partial<Record<ScannerStatus, string>> = {
  starting: 'Abrindo a câmera…',
  insecure:
    'A câmera só funciona em páginas seguras (https). No celular, abra o app pelo endereço https.',
  denied:
    'Sem acesso à câmera. Libere a permissão nas configurações do navegador, ou digite o código.',
  unsupported: 'Este navegador não consegue usar a câmera aqui. Digite o código.',
  error: 'Não foi possível abrir a câmera. Digite o código.'
}

// Rascunho vazio: código desconhecido ou foto do rótulo
const EMPTY_DRAFT: ScanDraft = {
  barcode: null,
  found: false,
  name: '',
  brand: '',
  category: null,
  imageUrl: null,
  photo: null
}

const ROUND_BUTTON =
  'w-11 h-11 rounded-full flex items-center justify-center text-white bg-white/15 border border-white/25 backdrop-blur-md active:scale-95 transition-transform'
const PILL =
  'h-11 px-[18px] rounded-full inline-flex items-center gap-2 text-sm font-medium text-white bg-white/15 border border-white/25 backdrop-blur-md active:scale-95 transition-transform'
const CORNER = 'absolute w-10 h-10 border-[#8ec5a0]'

// Tela cheia sobre a câmera: lê o código de barras sozinha ou tira a foto do
// rótulo. Fica acima do cabeçalho e da barra de navegação (camada 101) e
// abaixo dos modais (105+)
export default function ScanProductPage() {
  const router = useRouter()
  const { user } = useAuth()
  const videoRef = useRef<HTMLVideoElement>(null)
  const galleryInputRef = useRef<HTMLInputElement>(null)

  const [mode, setMode] = useState<Mode>('barcode')
  const [phase, setPhase] = useState<Phase>('scanning')
  const [draft, setDraft] = useState<ScanDraft | null>(null)
  const [isTyping, setIsTyping] = useState(false)
  const [typedCode, setTypedCode] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [])

  const handleBarcode = useCallback(
    async (barcode: string) => {
      setIsTyping(false)
      setPhase('looking')
      try {
        const found = await lookupBarcode(barcode)
        // Ninguém conhece o código: a pessoa preenche nome e marca no mesmo
        // cartão, e o código passa a ser reconhecido na próxima leitura
        setDraft(
          found
            ? {
                ...EMPTY_DRAFT,
                barcode,
                found: true,
                name: found.name,
                brand: found.brand ?? '',
                category: found.category,
                imageUrl: found.imageUrl
              }
            : { ...EMPTY_DRAFT, barcode }
        )
        setPhase('found')
      } catch (error) {
        console.error(error)
        showToast.error('Erro ao buscar o produto. Tente de novo')
        setPhase('scanning')
      }
    },
    []
  )

  const { status, hasTorch, isTorchOn, toggleTorch } = useBarcodeScanner(videoRef, {
    enabled: phase === 'scanning',
    detecting: mode === 'barcode' && !isTyping,
    onDetected: handleBarcode
  })

  const isBlocked =
    status === 'insecure' ||
    status === 'denied' ||
    status === 'unsupported' ||
    status === 'error'
  const overlayMessage =
    phase === 'looking'
      ? 'Buscando o produto…'
      : phase === 'scanning'
        ? STATUS_MESSAGES[status]
        : null

  const close = () => {
    if (window.history.length > 1) router.back()
    else router.push('/collection/products')
  }

  const showPhotoDraft = (photo: File) => {
    setDraft({ ...EMPTY_DRAFT, photo })
    setPhase('found')
  }

  const handleShutter = async () => {
    const video = videoRef.current
    const photo = video ? await captureVideoFrame(video) : null
    if (!photo) {
      showToast.error('Não foi possível tirar a foto')
      return
    }
    showPhotoDraft(photo)
  }

  const handleGalleryPhoto = (event: React.ChangeEvent<HTMLInputElement>) => {
    const photo = event.target.files?.[0]
    event.target.value = ''
    if (photo) showPhotoDraft(photo)
  }

  const handleTypedCode = (event: React.FormEvent) => {
    event.preventDefault()
    const barcode = normalizeBarcode(typedCode)
    if (!isValidBarcode(barcode)) {
      showToast.error('Código inválido. Confira os números')
      return
    }
    setTypedCode('')
    void handleBarcode(barcode)
  }

  const closeResult = useCallback(() => {
    if (isSaving) return
    setDraft(null)
    setPhase('scanning')
  }, [isSaving])

  const handleSave = async (values: ScanResultValues, scanAnother: boolean) => {
    if (!user || !draft) return
    setIsSaving(true)
    const name = values.name.trim()
    const brand = values.brand.trim()

    try {
      await createProduct(
        user.id,
        {
          name,
          brand,
          category: values.category,
          usage_frequency: values.usage_frequency,
          quantity: 1,
          price: null,
          status: values.status,
          opened_at: values.status === 'open' ? formatDateKey(getTodayLocal()) : null,
          expiry_date: null,
          paused_at: null,
          review: null,
          is_favorite: false,
          barcode: draft.barcode
        },
        values.photo ?? draft.imageUrl
      )

      if (draft.barcode && !draft.found) {
        void contributeToCatalog({
          barcode: draft.barcode,
          name,
          brand,
          category: values.category
        })
      }

      showToast.success('Produto salvo!')
      if (scanAnother) {
        setDraft(null)
        setPhase('scanning')
      } else {
        router.push('/collection/products')
        router.refresh()
      }
    } catch (error) {
      console.error(error)
      showToast.error('Erro ao salvar')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[101] overflow-hidden text-white font-sans bg-[radial-gradient(ellipse_at_50%_40%,#3b4a40_0%,#1a261e_55%,#0f1712_100%)]">
      <video
        ref={videoRef}
        playsInline
        muted
        aria-label="Imagem da câmera"
        className={cn(
          'absolute inset-0 w-full h-full object-cover',
          isBlocked && 'hidden'
        )}
      />
      {/* Sombras em cima e embaixo para os textos ficarem legíveis sobre a imagem */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-[#0f1712]/80 to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-[#0f1712]/85 to-transparent"
      />

      <div className="relative h-full flex flex-col items-center pt-[max(18px,env(safe-area-inset-top))] pb-[max(32px,env(safe-area-inset-bottom))]">
        <header className="w-full px-5 flex items-center justify-between">
          <button type="button" onClick={close} aria-label="Fechar scanner" className={ROUND_BUTTON}>
            <X className="w-5 h-5" />
          </button>
          <h1 className="font-poppins text-base font-medium">Novo produto</h1>
          {hasTorch && phase === 'scanning' ? (
            <button
              type="button"
              onClick={toggleTorch}
              aria-label={isTorchOn ? 'Desligar lanterna' : 'Ligar lanterna'}
              aria-pressed={isTorchOn}
              className={cn(ROUND_BUTTON, isTorchOn && 'bg-white text-[#2f5a40]')}
            >
              {isTorchOn ? <ZapOff className="w-5 h-5" /> : <Zap className="w-5 h-5" />}
            </button>
          ) : (
            <span aria-hidden="true" className="w-11 h-11" />
          )}
        </header>

        <div
          role="tablist"
          aria-label="Modo do scanner"
          className="mt-3 flex gap-1 p-1 rounded-full bg-white/[0.12] border border-white/20 backdrop-blur-md"
        >
          {MODES.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={mode === id}
              onClick={() => setMode(id)}
              className={cn(
                'h-10 px-4 rounded-full text-[13px] transition-colors',
                mode === id
                  ? 'bg-white text-[#2f5a40] font-semibold'
                  : 'text-[#e3efe7] font-medium'
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex-1 w-full flex flex-col items-center justify-center px-6">
          <div className="relative w-[74%] max-w-[300px] aspect-[29/34]">
            {!isBlocked && (
              <>
                <span aria-hidden="true" className={cn(CORNER, 'top-0 left-0 border-t-4 border-l-4 rounded-tl-3xl')} />
                <span aria-hidden="true" className={cn(CORNER, 'top-0 right-0 border-t-4 border-r-4 rounded-tr-3xl')} />
                <span aria-hidden="true" className={cn(CORNER, 'bottom-0 left-0 border-b-4 border-l-4 rounded-bl-3xl')} />
                <span aria-hidden="true" className={cn(CORNER, 'bottom-0 right-0 border-b-4 border-r-4 rounded-br-3xl')} />
                {mode === 'barcode' && phase === 'scanning' && status === 'scanning' && (
                  <span
                    aria-hidden="true"
                    className="absolute left-6 right-6 top-[68%] h-0.5 rounded-full bg-[#8ec5a0] shadow-[0_0_12px_2px_rgba(142,197,160,0.8)] animate-pulse"
                  />
                )}
              </>
            )}

            {overlayMessage && (
              <div
                role="status"
                className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-4 text-center text-sm leading-relaxed text-[#e3efe7]"
              >
                {(phase === 'looking' || status === 'starting') && (
                  <Loader2 className="w-6 h-6 animate-spin" aria-hidden="true" />
                )}
                {overlayMessage}
              </div>
            )}
          </div>

          {!isBlocked && (
            <p className="mt-7 text-center text-[15px] leading-relaxed text-[#e3efe7] whitespace-pre-line">
              {HINTS[mode]}
            </p>
          )}
        </div>

        <div className="flex flex-col items-center gap-5">
          {mode === 'label' && !isBlocked ? (
            <button
              type="button"
              onClick={handleShutter}
              disabled={status !== 'scanning'}
              aria-label="Tirar foto do rótulo"
              className="w-[76px] h-[76px] rounded-full border-4 border-white/90 flex items-center justify-center active:scale-95 transition-transform disabled:opacity-50"
            >
              <span className="w-[60px] h-[60px] rounded-full bg-gradient-to-r from-[#8ec5a0] to-[#3a6b4d]" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setIsTyping(true)}
              className="h-[76px] px-4 text-sm font-semibold text-white underline underline-offset-4"
            >
              Digitar os números do código
            </button>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => galleryInputRef.current?.click()}
              className={PILL}
            >
              <ImageIcon className="w-4 h-4" aria-hidden="true" />
              Galeria
            </button>
            <button
              type="button"
              onClick={() => {
                setDraft(EMPTY_DRAFT)
                setPhase('found')
              }}
              className={PILL}
            >
              <PencilLine className="w-4 h-4" aria-hidden="true" />
              Digitar manualmente
            </button>
          </div>
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            onChange={handleGalleryPhoto}
            className="hidden"
          />
        </div>
      </div>

      {isTyping && (
        <div
          className="absolute inset-0 z-10 flex items-end justify-center bg-[#0f1712]/50 animate-in fade-in duration-200"
          onClick={() => setIsTyping(false)}
        >
          <form
            onSubmit={handleTypedCode}
            onClick={event => event.stopPropagation()}
            className="w-full max-w-md rounded-t-[32px] bg-white px-6 pt-6 pb-[max(24px,env(safe-area-inset-bottom))] text-[#1f2a22] animate-in slide-in-from-bottom-8 duration-300"
          >
            <label className="block">
              <span className="block text-[#3a6b4d] text-xs font-semibold uppercase tracking-wider pl-1 mb-1">
                Números do código de barras
              </span>
              <input
                autoFocus
                value={typedCode}
                onChange={event => setTypedCode(event.target.value)}
                inputMode="numeric"
                autoComplete="off"
                placeholder="Ex: 7891234567890"
                className="w-full h-12 rounded-xl border border-gray-200 bg-gray-50/50 px-4 text-base tracking-wider focus:ring-2 focus:ring-[#3a6b4d] outline-none"
              />
            </label>
            <div className="mt-4 flex gap-3">
              <button
                type="button"
                onClick={() => setIsTyping(false)}
                className="flex-1 h-12 rounded-full border-2 border-[#e2ebe4] text-sm font-semibold text-[#3a6b4d]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={!typedCode.trim()}
                className="flex-[1.4] h-12 rounded-full bg-[#5f8c73] text-sm font-semibold text-white shadow-[0_8px_14px_-6px_rgba(58,107,77,0.55)] disabled:opacity-50"
              >
                Buscar
              </button>
            </div>
          </form>
        </div>
      )}

      {phase === 'found' && draft && (
        <ScanResultSheet
          draft={draft}
          isSaving={isSaving}
          onCloseAction={closeResult}
          onSaveAction={handleSave}
        />
      )}
    </div>
  )
}
