'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Barcode,
  Camera,
  Image as ImageIcon,
  Keyboard,
  Loader2,
  PencilLine,
  Sparkles,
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
  ReadingScreen,
  type ReadingFailure,
  type ReadingStep
} from '@/components/scanner/ReadingScreen'
import { CoverChoice } from '@/components/scanner/CoverChoice'
import {
  DARK_GLASS,
  DARK_GLASS_BUTTON,
  DARK_GLASS_PANEL,
  GREEN_ORB
} from '@/components/scanner/glass'
import {
  captureVideoFrame,
  useBarcodeScanner,
  type ScannerStatus
} from '@/hooks/useBarcodeScanner'
import { useAuth } from '@/providers/UserAuthProvider'
import { showToast } from '@/providers/ToasterProvider'
import {
  contributeToCatalog,
  findWebPhoto,
  lookupBarcode,
  recognizeProductPhoto,
  RecognitionLimitError,
  segmentProductPhoto
} from '@/services/catalog.service'
import { createProduct } from '@/services/product.service'
import { isValidBarcode, normalizeBarcode } from '@/lib/catalog'
import { formatDateKey, getTodayLocal } from '@/lib/date'
import { compressImage, cropImage, cutOutImage } from '@/lib/image'
import { setPendingPhoto } from '@/lib/pending-photo'
import {
  getCropRect,
  getCutoutRect,
  type ProductBox,
  type RecognizedProduct
} from '@/lib/product-recognition'
import { cn } from '@/lib/utils'

type Mode = 'barcode' | 'label'
type Phase = 'scanning' | 'looking' | 'found' | 'reading' | 'choosing'

// Foto enviada para a IA: o suficiente para ler o rótulo, sem pesar no envio
const RECOGNITION_MAX_DIMENSION = 1024

const MODES: { id: Mode; label: string; icon: typeof Barcode }[] = [
  { id: 'barcode', label: 'Código', icon: Barcode },
  { id: 'label', label: 'Foto com IA', icon: Sparkles }
]

const HINTS: Record<Mode, string> = {
  barcode: 'Aponte para o código de barras. A leitura é automática.',
  label: 'Enquadre a frente da embalagem. A IA lê marca e nome.'
}

const STATUS_MESSAGES: Partial<Record<ScannerStatus, string>> = {
  starting: 'Abrindo a câmera…',
  insecure:
    'A câmera só funciona em páginas seguras (https). No celular, abra o app pelo endereço https.',
  denied:
    'Sem acesso à câmera. Libere a permissão nas configurações do navegador, ou use a galeria.',
  unsupported: 'Este navegador não consegue usar a câmera aqui. Use a galeria.',
  error: 'Não foi possível abrir a câmera. Use a galeria.'
}

// Rascunho vazio: código desconhecido ou cadastro à mão
const EMPTY_DRAFT: ScanDraft = {
  barcode: null,
  found: false,
  name: '',
  brand: '',
  category: null,
  imageUrl: null,
  photo: null
}

// Foto em leitura pela IA e o que já se sabe dela
interface Reading {
  photo: File
  url: string
  step: ReadingStep
  box: ProductBox | null
  failure: ReadingFailure | null
  product: RecognizedProduct | null
  cover: File | null
  webPhoto: File | null
}

const CORNER = 'absolute w-[34px] h-[34px] border-white'
const DOCK_ACTION =
  'flex flex-col items-center gap-1.5 min-w-16 text-xs font-medium text-[#e9f2ec] active:scale-95 transition-transform'
const DOCK_ICON =
  'w-11 h-11 rounded-[14px] flex items-center justify-center bg-white/[0.14] border border-white/30'

// Tela cheia sobre a câmera: lê o código de barras sozinha ou tira a foto da
// embalagem para a IA ler. Fica acima do cabeçalho e da barra de navegação
// (camada 101) e abaixo dos modais (105+)
export default function ScanProductPage() {
  const router = useRouter()
  const { user } = useAuth()
  const videoRef = useRef<HTMLVideoElement>(null)
  const galleryInputRef = useRef<HTMLInputElement>(null)
  // Cada leitura ganha um número; respostas de uma leitura cancelada são ignoradas
  const readingIdRef = useRef(0)

  const [mode, setMode] = useState<Mode>('label')
  const [phase, setPhase] = useState<Phase>('scanning')
  const [draft, setDraft] = useState<ScanDraft | null>(null)
  const [reading, setReading] = useState<Reading | null>(null)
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

  const handleBarcode = useCallback(async (barcode: string) => {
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
  }, [])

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

  // Formulário de cadastro com a capa e, se a IA leu, o resto já preenchido
  const openForm = (photo: File, product: RecognizedProduct | null) => {
    setPendingPhoto(photo)
    const params = new URLSearchParams({ photo: '1' })
    if (product) {
      params.set('ai', '1')
      params.set('name', product.name)
      if (product.brand) params.set('brand', product.brand)
      if (product.category) params.set('category', product.category)
    }
    router.push(`/collection/newProduct?${params.toString()}`)
  }

  const updateReading = (id: number, changes: Partial<Reading>) => {
    if (id !== readingIdRef.current) return
    setReading(current => (current ? { ...current, ...changes } : current))
  }

  const startReading = async (photo: File) => {
    const id = ++readingIdRef.current
    setReading({
      photo,
      url: URL.createObjectURL(photo),
      step: 'reading',
      box: null,
      failure: null,
      product: null,
      cover: null,
      webPhoto: null
    })
    setPhase('reading')

    try {
      const upload = await compressImage(photo, RECOGNITION_MAX_DIMENSION)
      // O contorno da embalagem demora mais que a leitura: começa junto
      const outlinePromise = segmentProductPhoto(upload)
      const product = await recognizeProductPhoto(upload)
      if (id !== readingIdRef.current) return
      if (!product) {
        updateReading(id, { failure: 'unreadable' })
        return
      }

      updateReading(id, { step: 'searching', box: product.box, product })
      const [outline, webPhoto] = await Promise.all([
        outlinePromise,
        findWebPhoto(upload, product.name, product.brand)
      ])
      // Sem contorno, a capa é o quadrado em volta do produto
      const box = product.box
      const cover = outline
        ? await cutOutImage(photo, outline, (width, height) =>
            getCutoutRect(outline, width, height)
          )
        : box
          ? await cropImage(photo, (width, height) => getCropRect(box, width, height))
          : photo
      if (id !== readingIdRef.current) return

      updateReading(id, { cover, webPhoto })
      setPhase('choosing')
    } catch (error) {
      if (id !== readingIdRef.current) return
      console.error(error)
      updateReading(id, {
        failure: error instanceof RecognitionLimitError ? 'limit' : 'error'
      })
    }
  }

  const cancelReading = () => {
    readingIdRef.current++
    setReading(null)
    setPhase('scanning')
  }

  const handleShutter = async () => {
    const video = videoRef.current
    const photo = video ? await captureVideoFrame(video) : null
    if (!photo) {
      showToast.error('Não foi possível tirar a foto')
      return
    }
    void startReading(photo)
  }

  const handleGalleryPhoto = (event: React.ChangeEvent<HTMLInputElement>) => {
    const photo = event.target.files?.[0]
    event.target.value = ''
    if (photo) void startReading(photo)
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

  const isLabelMode = mode === 'label'

  return (
    <div className="fixed inset-0 z-[101] overflow-hidden text-white font-sans bg-[linear-gradient(180deg,#2b342d_0%,#46503f_42%,#2a3129_70%,#151b16_100%)]">
      <video
        ref={videoRef}
        playsInline
        muted
        aria-label="Imagem da câmera"
        className={cn('absolute inset-0 w-full h-full object-cover', isBlocked && 'hidden')}
      />

      <div className="relative h-full flex flex-col items-center pt-[max(18px,env(safe-area-inset-top))] pb-[max(28px,env(safe-area-inset-bottom))]">
        <header className="relative z-10 w-full px-5 flex items-center justify-between">
          <button type="button" onClick={close} aria-label="Fechar scanner" className={DARK_GLASS_BUTTON}>
            <X className="w-5 h-5" />
          </button>
          <h1 className="font-poppins text-base font-medium [text-shadow:0_1px_8px_rgba(0,0,0,0.35)]">
            Novo produto
          </h1>
          {hasTorch && phase === 'scanning' ? (
            <button
              type="button"
              onClick={toggleTorch}
              aria-label={isTorchOn ? 'Desligar lanterna' : 'Ligar lanterna'}
              aria-pressed={isTorchOn}
              className={cn(
                DARK_GLASS_BUTTON,
                isTorchOn && 'bg-[linear-gradient(160deg,#ffffff,rgba(255,255,255,0.82))] text-[#2f5a40]'
              )}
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
          className={cn('relative z-10 mt-4 grid grid-cols-2 gap-1 p-1 w-[280px] rounded-full', DARK_GLASS)}
        >
          {MODES.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={mode === id}
              onClick={() => setMode(id)}
              className={cn(
                'h-10 rounded-full inline-flex items-center justify-center gap-1.5 text-[13px] transition-all duration-300',
                mode === id
                  ? 'text-white font-semibold border border-white/60 bg-[linear-gradient(160deg,rgba(255,255,255,0.42),rgba(255,255,255,0.14)_55%,rgba(184,224,196,0.22))] backdrop-blur-xl backdrop-saturate-[180%] shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),inset_0_-1px_2px_rgba(184,224,196,0.45),0_6px_16px_rgba(0,0,0,0.22)] [text-shadow:0_1px_6px_rgba(0,0,0,0.25)]'
                  : 'text-[#f0f6f2]/80 font-medium border border-transparent'
              )}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>

        <div className="flex-1 min-h-0 w-full flex flex-col items-center justify-center px-6">
          <div
            className={cn(
              'relative rounded-[32px] transition-all duration-300',
              isLabelMode
                ? 'w-[64%] max-w-[260px] aspect-[25/37]'
                : 'w-[78%] max-w-[320px] aspect-[15/7]',
              !isBlocked && 'shadow-[0_0_0_9999px_rgba(10,18,13,0.52)]'
            )}
          >
            {!isBlocked && (
              <>
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-[32px] border border-white/30 shadow-[inset_0_0_30px_rgba(142,197,160,0.18)]"
                />
                <span aria-hidden="true" className={cn(CORNER, '-top-0.5 -left-0.5 border-t-[3px] border-l-[3px] rounded-tl-[30px]')} />
                <span aria-hidden="true" className={cn(CORNER, '-top-0.5 -right-0.5 border-t-[3px] border-r-[3px] rounded-tr-[30px]')} />
                <span aria-hidden="true" className={cn(CORNER, '-bottom-0.5 -left-0.5 border-b-[3px] border-l-[3px] rounded-bl-[30px]')} />
                <span aria-hidden="true" className={cn(CORNER, '-bottom-0.5 -right-0.5 border-b-[3px] border-r-[3px] rounded-br-[30px]')} />
                {!isLabelMode && phase === 'scanning' && status === 'scanning' && (
                  <span
                    aria-hidden="true"
                    className="absolute left-[22px] right-[22px] top-1/2 h-0.5 rounded-full bg-[linear-gradient(90deg,rgba(142,197,160,0),#b8e0c4_30%,#b8e0c4_70%,rgba(142,197,160,0))] shadow-[0_0_14px_3px_rgba(142,197,160,0.7)] animate-pulse"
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
            <p className="relative z-10 mt-7 max-w-[300px] px-[18px] py-2.5 rounded-full text-center text-[13px] leading-snug font-medium bg-[#122017]/40 border border-white/20 backdrop-blur-lg">
              {HINTS[mode]}
            </p>
          )}
        </div>

        <nav
          aria-label="Ações do scanner"
          className={cn(
            'relative z-10 w-[calc(100%-40px)] max-w-md h-[116px] px-[22px] rounded-[40px] grid grid-cols-[1fr_auto_1fr] items-center',
            DARK_GLASS_PANEL
          )}
        >
          <button
            type="button"
            onClick={() => galleryInputRef.current?.click()}
            className={cn(DOCK_ACTION, 'justify-self-start')}
          >
            <span className={DOCK_ICON}>
              <ImageIcon className="w-5 h-5" aria-hidden="true" />
            </span>
            Galeria
          </button>

          {isLabelMode && !isBlocked ? (
            <button
              type="button"
              onClick={handleShutter}
              disabled={status !== 'scanning' || phase !== 'scanning'}
              aria-label="Tirar foto da embalagem"
              className="w-20 h-20 rounded-full flex items-center justify-center bg-white/[0.12] border-[3px] border-white/90 shadow-[0_0_0_6px_rgba(255,255,255,0.12),0_10px_26px_rgba(0,0,0,0.3)] active:scale-95 transition-transform disabled:opacity-50"
            >
              <span className={cn('w-[62px] h-[62px] rounded-full flex items-center justify-center', GREEN_ORB)}>
                <Camera className="w-6 h-6" aria-hidden="true" />
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setIsTyping(true)}
              className={DOCK_ACTION}
            >
              <span className={cn('w-16 h-16 rounded-full flex items-center justify-center', DARK_GLASS)}>
                <Keyboard className="w-6 h-6" aria-hidden="true" />
              </span>
              Digitar código
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setDraft(EMPTY_DRAFT)
              setPhase('found')
            }}
            className={cn(DOCK_ACTION, 'justify-self-end')}
          >
            <span className={DOCK_ICON}>
              <PencilLine className="w-5 h-5" aria-hidden="true" />
            </span>
            Manual
          </button>
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            onChange={handleGalleryPhoto}
            className="hidden"
          />
        </nav>
      </div>

      {isTyping && (
        <div
          className="absolute inset-0 z-20 flex items-end justify-center bg-[#0f1712]/50 animate-in fade-in duration-200"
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

      {phase === 'reading' && reading && (
        <ReadingScreen
          photoUrl={reading.url}
          box={reading.box}
          step={reading.step}
          failure={reading.failure}
          onCancelAction={cancelReading}
          onRetryAction={cancelReading}
          onManualAction={() => openForm(reading.photo, null)}
        />
      )}

      {phase === 'choosing' && reading?.product && reading.cover && (
        <CoverChoice
          product={reading.product}
          ownPhoto={reading.cover}
          webPhoto={reading.webPhoto}
          onBackAction={cancelReading}
          onConfirmAction={photo => openForm(photo, reading.product)}
        />
      )}
    </div>
  )
}
