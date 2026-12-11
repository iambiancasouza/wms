'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Barcode,
  ChevronLeft,
  Image as ImageIcon,
  Keyboard,
  Loader2,
  PencilLine,
  Sparkles,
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
import { ProductFound } from '@/components/scanner/ProductFound'
import { StaticLeaves } from '@/components/layout/staticLeaves'
import {
  WHITE_GLASS,
  WHITE_GLASS_BUTTON,
  WHITE_GLASS_ROUND_BUTTON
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
  RecognitionLimitError
} from '@/services/catalog.service'
import { createProduct } from '@/services/product.service'
import { isValidBarcode, normalizeBarcode } from '@/lib/catalog'
import { DEFAULT_PRODUCT_CATEGORY } from '@/lib/category'
import { formatDateKey, getTodayLocal } from '@/lib/date'
import { compressImage } from '@/lib/image'
import { setPendingPhoto } from '@/lib/pending-photo'
import type { ProductBox, RecognizedProduct } from '@/lib/product-recognition'
import { cn } from '@/lib/utils'

type Mode = 'barcode' | 'label'
type Phase = 'scanning' | 'looking' | 'found' | 'reading' | 'result'

// Foto enviada para a IA: o suficiente para ler o rótulo, sem pesar no envio
const RECOGNITION_MAX_DIMENSION = 1024

const MODES: { id: Mode; label: string; icon: typeof Barcode }[] = [
  { id: 'barcode', label: 'Código', icon: Barcode },
  { id: 'label', label: 'Foto com IA', icon: Sparkles }
]

const HINTS: Record<Mode, string> = {
  barcode: 'A leitura do código é automática',
  label: 'Enquadre a frente da embalagem'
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
  // Foto da internet, a única que vira capa
  webPhoto: File | null
  // A foto não veio porque a cota gratuita da busca acabou
  photoLimited: boolean
}

// Cantos no verde-claro do botão principal da home
const CORNER = 'absolute w-11 h-11 border-[#8ec5a0]'

// Tela cheia sobre a câmera: lê o código de barras sozinha ou tira a foto da
// embalagem para a IA ler. Fica acima do cabeçalho e da barra de navegação
// (camada 101) e abaixo dos modais (105+)
export default function ScanProductPage() {
  const router = useRouter()
  const { user } = useAuth()
  const videoRef = useRef<HTMLVideoElement>(null)
  const galleryInputRef = useRef<HTMLInputElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const holeRef = useRef<HTMLSpanElement>(null)
  // Recorte do vídeo: a câmera só aparece dentro do quadro, e fora dele fica
  // o fundo do app. Começa escondido até medir o quadro
  const [videoClip, setVideoClip] = useState('inset(50%)')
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

  // Acompanha o tamanho e a posição do quadro (muda com o modo e com a tela)
  useEffect(() => {
    const root = rootRef.current
    const hole = holeRef.current
    if (!root || !hole) return

    const observer = new ResizeObserver(() => {
      const outer = root.getBoundingClientRect()
      const inner = hole.getBoundingClientRect()
      setVideoClip(
        `inset(${inner.top - outer.top}px ${outer.right - inner.right}px ${outer.bottom - inner.bottom}px ${inner.left - outer.left}px round 22px)`
      )
    })
    observer.observe(root)
    observer.observe(hole)
    return () => observer.disconnect()
  }, [isBlocked])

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

  // Formulário de cadastro com o que a IA leu e, se houver, a foto da internet
  const openForm = (photo: File | null, product: RecognizedProduct | null) => {
    const params = new URLSearchParams()
    if (photo) {
      setPendingPhoto(photo)
      params.set('photo', '1')
    }
    if (product) {
      params.set('ai', '1')
      params.set('name', product.name)
      if (product.brand) params.set('brand', product.brand)
      if (product.category) params.set('category', product.category)
    }
    const query = params.toString()
    router.push(`/collection/newProduct${query ? `?${query}` : ''}`)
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
      webPhoto: null,
      photoLimited: false
    })
    setPhase('reading')

    try {
      const upload = await compressImage(photo, RECOGNITION_MAX_DIMENSION)
      const product = await recognizeProductPhoto(upload)
      if (id !== readingIdRef.current) return
      if (!product) {
        updateReading(id, { failure: 'unreadable' })
        return
      }

      updateReading(id, { step: 'searching', box: product.box, product })
      const web = await findWebPhoto(upload, product.fullName, product.brand)
      if (id !== readingIdRef.current) return

      updateReading(id, { webPhoto: web.photo, photoLimited: web.limited })
      setPhase('result')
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

  const goToCollection = () => {
    router.push('/collection/products')
    router.refresh()
  }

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
        goToCollection()
      }
    } catch (error) {
      console.error(error)
      showToast.error('Erro ao salvar')
    } finally {
      setIsSaving(false)
    }
  }

  // Produto lido pela IA, direto para a coleção com os mesmos padrões do
  // cartão do código de barras (lacrado, uso de dia e de noite)
  const handleAddRecognized = async () => {
    const current = reading
    const product = current?.product
    if (!user || !current || !product) return
    setIsSaving(true)

    try {
      await createProduct(
        user.id,
        {
          name: product.name,
          brand: product.brand ?? '',
          category: product.category ?? DEFAULT_PRODUCT_CATEGORY,
          usage_frequency: 'both',
          quantity: 1,
          price: null,
          status: 'closed',
          opened_at: null,
          expiry_date: null,
          paused_at: null,
          review: null,
          is_favorite: false,
          barcode: null
        },
        current.webPhoto
      )
      showToast.success('Produto adicionado à coleção!')
      goToCollection()
    } catch (error) {
      console.error(error)
      showToast.error('Erro ao salvar')
    } finally {
      setIsSaving(false)
    }
  }

  const isLabelMode = mode === 'label'

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[101] overflow-hidden bg-[#f0f5ed] text-[#3d5446] font-sans"
    >
      {/* Fundo do app (verde e folhas) atrás de uma camada branca: as folhas
          ficam como uma sombra ao longe */}
      <StaticLeaves />
      <div aria-hidden="true" className="absolute inset-0 bg-[#fbfcfa]/85" />

      <video
        ref={videoRef}
        playsInline
        muted
        aria-label="Imagem da câmera"
        style={{ clipPath: videoClip }}
        className={cn('absolute inset-0 w-full h-full object-cover', isBlocked && 'hidden')}
      />

      <div className="relative h-full flex flex-col items-center pt-[max(20px,env(safe-area-inset-top))] pb-[max(14px,env(safe-area-inset-bottom))]">
        <header className="relative z-10 w-full px-5 flex items-center justify-between">
          <button
            type="button"
            onClick={close}
            aria-label="Fechar scanner"
            className={cn(WHITE_GLASS_ROUND_BUTTON, 'w-[52px] h-[52px]')}
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h1 className="font-poppins text-lg font-medium text-[#3d5446]">
            Novo produto
          </h1>
          {hasTorch && phase === 'scanning' ? (
            <button
              type="button"
              onClick={toggleTorch}
              aria-label={isTorchOn ? 'Desligar lanterna' : 'Ligar lanterna'}
              aria-pressed={isTorchOn}
              className={cn(
                WHITE_GLASS_ROUND_BUTTON,
                'w-[52px] h-[52px]',
                isTorchOn && 'bg-none bg-white text-[#3d5446]'
              )}
            >
              {isTorchOn ? <ZapOff className="w-5 h-5" /> : <Zap className="w-5 h-5" />}
            </button>
          ) : (
            <span aria-hidden="true" className="w-[52px] h-[52px]" />
          )}
        </header>

        <div className="flex-1 min-h-0 w-full flex flex-col items-center px-6 pt-5 pb-4">
          <div
            className={cn(
              'relative transition-all duration-300',
              isLabelMode
                ? // Foto: o quadro ocupa toda a altura livre entre o topo e o texto
                  'flex-1 min-h-0 w-[88%] max-w-[360px]'
                : 'my-auto w-[88%] max-w-[350px] aspect-[32/23]'
            )}
          >
            {!isBlocked && (
              <>
                {/* Recorte por onde a câmera aparece (ver videoClip) */}
                <span
                  ref={holeRef}
                  aria-hidden="true"
                  className="absolute inset-2 rounded-[22px] border-2 border-white/80"
                />
                <span aria-hidden="true" className={cn(CORNER, 'top-0 left-0 border-t-[3px] border-l-[3px] rounded-tl-[26px]')} />
                <span aria-hidden="true" className={cn(CORNER, 'top-0 right-0 border-t-[3px] border-r-[3px] rounded-tr-[26px]')} />
                <span aria-hidden="true" className={cn(CORNER, 'bottom-0 left-0 border-b-[3px] border-l-[3px] rounded-bl-[26px]')} />
                <span aria-hidden="true" className={cn(CORNER, 'bottom-0 right-0 border-b-[3px] border-r-[3px] rounded-br-[26px]')} />
                {phase === 'scanning' && status === 'scanning' && (
                  <span
                    aria-hidden="true"
                    className="absolute -left-6 -right-6 top-1/2 h-[3px] rounded-full bg-[linear-gradient(90deg,rgba(142,197,160,0),#8ec5a0_22%,#d4f0dc_50%,#8ec5a0_78%,rgba(142,197,160,0))] shadow-[0_0_16px_4px_rgba(142,197,160,0.6)] animate-pulse"
                  />
                )}
              </>
            )}

            {overlayMessage && (
              <div
                role="status"
                className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-4 text-center text-sm font-medium leading-relaxed text-[#3d5446]"
              >
                {(phase === 'looking' || status === 'starting') && (
                  <Loader2 className="w-6 h-6 animate-spin" aria-hidden="true" />
                )}
                {overlayMessage}
              </div>
            )}
          </div>

          {!isBlocked && (
            <p className="relative z-10 mt-4 text-center text-[13px] font-medium text-[#5b6f62]">
              {HINTS[mode]}
            </p>
          )}
        </div>

        <div
          role="tablist"
          aria-label="Modo do scanner"
          className="relative z-10 mb-4 flex justify-center gap-1"
        >
          {MODES.map(({ id, label, icon: Icon }) => {
            const selected = mode === id
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setMode(id)}
                className={cn(
                  'h-9 px-4 rounded-full inline-flex items-center gap-1.5 font-poppins text-[13px] transition-all duration-300',
                  selected
                    ? cn('font-semibold text-[#3d5446]', WHITE_GLASS)
                    : 'font-medium text-[#5b6f62] border-2 border-transparent'
                )}
              >
                {selected && <Icon className="w-3.5 h-3.5" aria-hidden="true" />}
                {label}
              </button>
            )
          })}
        </div>

        <nav
          aria-label="Ações do scanner"
          className="relative z-10 w-full max-w-md px-10 flex items-center justify-between"
        >
          <button
            type="button"
            onClick={() => galleryInputRef.current?.click()}
            aria-label="Escolher foto da galeria"
            className={cn(WHITE_GLASS_ROUND_BUTTON, 'w-14 h-14')}
          >
            <ImageIcon className="w-[22px] h-[22px]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={isLabelMode && !isBlocked ? handleShutter : () => setIsTyping(true)}
            disabled={isLabelMode && !isBlocked && (status !== 'scanning' || phase !== 'scanning')}
            aria-label={isLabelMode && !isBlocked ? 'Tirar foto da embalagem' : 'Digitar o código'}
            className="w-[84px] h-[84px] shrink-0 rounded-full flex items-center justify-center border-4 border-white bg-white/30 text-[#3a6b4d] shadow-[0_0_0_1px_rgba(31,42,34,0.08),0_12px_26px_rgba(31,42,34,0.16)] active:scale-95 transition-transform disabled:opacity-50"
          >
            <span className="w-[66px] h-[66px] rounded-full flex items-center justify-center bg-white shadow-[0_2px_8px_rgba(31,42,34,0.12)]">
              {!(isLabelMode && !isBlocked) && <Keyboard className="w-[26px] h-[26px]" aria-hidden="true" />}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setDraft(EMPTY_DRAFT)
              setPhase('found')
            }}
            aria-label="Cadastrar à mão"
            className={cn(WHITE_GLASS_ROUND_BUTTON, 'w-14 h-14')}
          >
            <PencilLine className="w-[22px] h-[22px]" aria-hidden="true" />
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
            className="w-full max-w-md rounded-t-[32px] bg-[#fbfcfa] px-6 pt-6 pb-[max(24px,env(safe-area-inset-bottom))] text-[#3d5446] animate-in slide-in-from-bottom-8 duration-300"
          >
            <label className="block">
              <span className="block text-[#5b6f62] text-xs font-semibold uppercase tracking-wider pl-1 mb-1">
                Números do código de barras
              </span>
              <input
                autoFocus
                value={typedCode}
                onChange={event => setTypedCode(event.target.value)}
                inputMode="numeric"
                autoComplete="off"
                placeholder="Ex: 7891234567890"
                className="w-full h-12 rounded-xl border border-[#e3e8e4] bg-white px-4 text-base tracking-wider placeholder:text-[#9aaba0] focus:ring-2 focus:ring-[#c9d2cc] outline-none"
              />
            </label>
            <div className="mt-4 flex gap-3">
              <button
                type="button"
                onClick={() => setIsTyping(false)}
                className={cn(WHITE_GLASS_BUTTON, 'flex-1 h-12 text-sm text-[#5b6f62]')}
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={!typedCode.trim()}
                className={cn(WHITE_GLASS_BUTTON, 'flex-[1.4] h-12 text-sm')}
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
          onManualAction={() => openForm(null, null)}
        />
      )}

      {phase === 'result' && reading?.product && (
        <ProductFound
          product={reading.product}
          photo={reading.webPhoto}
          photoLimited={reading.photoLimited}
          isSaving={isSaving}
          onCloseAction={cancelReading}
          onAddAction={handleAddRecognized}
          onEditAction={() => openForm(reading.webPhoto, reading.product)}
        />
      )}
    </div>
  )
}
