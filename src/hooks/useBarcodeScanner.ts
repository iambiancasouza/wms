'use client'

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import type { BarcodeDetector, BarcodeFormat } from 'barcode-detector/ponyfill'
import { isValidBarcode, normalizeBarcode } from '@/lib/catalog'

export type ScannerStatus =
  | 'starting'
  | 'scanning'
  // Página sem https (ex.: modo dev aberto pelo IP no celular): o navegador
  // não libera a câmera
  | 'insecure'
  | 'denied'
  | 'unsupported'
  | 'error'

// Códigos de produto de varejo. UPC-E fica de fora: é raro em cosméticos e o
// dígito verificador dele segue outra conta
const FORMATS: BarcodeFormat[] = ['ean_13', 'ean_8', 'upc_a']
const SCAN_INTERVAL_MS = 200

// Leitor nativo do navegador (Chrome no Android) quando ele entende os
// formatos; senão o substituto em WebAssembly (Safari/iPhone, Firefox), que só
// é baixado nesse caso
async function createDetector(): Promise<BarcodeDetector> {
  const Native = (globalThis as { BarcodeDetector?: typeof BarcodeDetector })
    .BarcodeDetector

  if (Native) {
    try {
      const supported = await Native.getSupportedFormats()
      if (FORMATS.every(format => supported.includes(format))) {
        return new Native({ formats: FORMATS })
      }
    } catch {
      // Nativo com defeito: usa o substituto
    }
  }

  const { BarcodeDetector: Ponyfill } = await import('barcode-detector/ponyfill')
  return new Ponyfill({ formats: FORMATS })
}

interface Options {
  // false desliga a câmera (ex.: enquanto o resultado está na tela)
  enabled: boolean
  // false mantém a câmera ligada sem procurar códigos (modo foto do rótulo)
  detecting: boolean
  onDetected: (barcode: string) => void
}

// Liga a câmera traseira no <video> e procura códigos de barras. Para na
// primeira leitura confirmada (o mesmo código válido em dois quadros seguidos)
export function useBarcodeScanner(
  videoRef: RefObject<HTMLVideoElement | null>,
  { enabled, detecting, onDetected }: Options
) {
  const [status, setStatus] = useState<ScannerStatus>('starting')
  const [hasTorch, setHasTorch] = useState(false)
  const [isTorchOn, setIsTorchOn] = useState(false)
  const trackRef = useRef<MediaStreamTrack | null>(null)
  const onDetectedRef = useRef(onDetected)
  const detectingRef = useRef(detecting)

  useEffect(() => {
    onDetectedRef.current = onDetected
    detectingRef.current = detecting
  }, [onDetected, detecting])

  // A câmera é aberta uma vez e reaproveitada enquanto a tela existir: pedir de
  // novo (getUserMedia) faz alguns navegadores (Safari/PWA no iPhone, Chrome
  // com "só desta vez") perguntarem a permissão outra vez
  const streamRef = useRef<MediaStream | null>(null)
  const detectorRef = useRef<BarcodeDetector | null>(null)

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!enabled || !video) return

    let cancelled = false
    let timer: number | undefined
    let lastValue = ''

    const scan = async (detector: BarcodeDetector) => {
      if (cancelled) return

      if (detectingRef.current && video.readyState >= video.HAVE_CURRENT_DATA) {
        try {
          const [barcode] = await detector.detect(video)
          const value = barcode ? normalizeBarcode(barcode.rawValue) : ''

          if (value && isValidBarcode(value)) {
            if (value === lastValue) {
              if (!cancelled) onDetectedRef.current(value)
              return
            }
            lastValue = value
          }
        } catch {
          // Quadro ilegível: tenta o próximo
        }
      }

      if (!cancelled) timer = window.setTimeout(() => scan(detector), SCAN_INTERVAL_MS)
    }

    const start = async () => {
      if (!window.isSecureContext) {
        setStatus('insecure')
        return
      }
      if (!navigator.mediaDevices?.getUserMedia) {
        setStatus('unsupported')
        return
      }

      let stream = streamRef.current
      const isLive = stream?.getVideoTracks().some(track => track.readyState === 'live')

      if (!stream || !isLive) {
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            audio: false,
            video: {
              facingMode: { ideal: 'environment' },
              width: { ideal: 1280 },
              height: { ideal: 720 }
            }
          })
        } catch (error) {
          if (cancelled) return
          const name = (error as DOMException)?.name
          setStatus(
            name === 'NotAllowedError' || name === 'SecurityError' ? 'denied' : 'error'
          )
          return
        }
        // Guarda mesmo se cancelado no meio: a próxima ativação reaproveita
        streamRef.current = stream
      }

      if (cancelled) return

      stream.getTracks().forEach(track => {
        track.enabled = true
      })
      if (video.srcObject !== stream) video.srcObject = stream
      await video.play().catch(() => {})

      const track = stream.getVideoTracks()[0] ?? null
      trackRef.current = track
      const capabilities = track?.getCapabilities?.() as
        | (MediaTrackCapabilities & { torch?: boolean })
        | undefined
      setHasTorch(Boolean(capabilities?.torch))
      setIsTorchOn(false)

      let detector = detectorRef.current
      if (!detector) {
        try {
          detector = await createDetector()
          detectorRef.current = detector
        } catch {
          if (!cancelled) setStatus('unsupported')
          return
        }
      }

      if (cancelled) return
      setStatus('scanning')
      void scan(detector)
    }

    void start()

    return () => {
      cancelled = true
      window.clearTimeout(timer)
      // Só pausa: a câmera é desligada de vez ao sair da tela
      const track = trackRef.current
      if (track) {
        track.applyConstraints({ advanced: [{ torch: false } as MediaTrackConstraintSet] })
          .catch(() => {})
      }
      streamRef.current?.getTracks().forEach(t => {
        t.enabled = false
      })
      video.pause()
      trackRef.current = null
      setStatus('starting')
      setHasTorch(false)
      setIsTorchOn(false)
    }
  }, [enabled, videoRef])

  const toggleTorch = useCallback(async () => {
    const track = trackRef.current
    if (!track) return

    const next = !isTorchOn
    try {
      await track.applyConstraints({
        advanced: [{ torch: next } as MediaTrackConstraintSet]
      })
      setIsTorchOn(next)
    } catch {
      setHasTorch(false)
    }
  }, [isTorchOn])

  return { status, hasTorch, isTorchOn, toggleTorch }
}

// Quadro atual da câmera como foto JPEG (para a capa do produto)
export async function captureVideoFrame(video: HTMLVideoElement) {
  if (!video.videoWidth || !video.videoHeight) return null

  const canvas = document.createElement('canvas')
  canvas.width = video.videoWidth
  canvas.height = video.videoHeight
  canvas.getContext('2d')?.drawImage(video, 0, 0, canvas.width, canvas.height)

  const blob = await new Promise<Blob | null>(resolve =>
    canvas.toBlob(resolve, 'image/jpeg', 0.9)
  )
  return blob
    ? new File([blob], `produto-${Date.now()}.jpg`, { type: 'image/jpeg' })
    : null
}
