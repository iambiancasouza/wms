'use client'

import { useState } from 'react'
import Image from 'next/image'
import { ImageOff, Loader2, Plus, X } from 'lucide-react'
import { PRODUCT_CATEGORIES } from '@/lib/category'
import { cn } from '@/lib/utils'
import type { RecognizedProduct } from '@/lib/product-recognition'
import { GlassBlobs, GlassBottle } from './GlassDecor'
import {
  CLOSE_GLASS_BUTTON,
  GLASS_ICON,
  PREMIUM_GLASS,
  SCANNER_BACKGROUND,
  WHITE_GLASS,
  WHITE_GLASS_BUTTON,
  WHITE_SHEET
} from './glass'

const ADD_BUTTON = `w-full h-[54px] ${WHITE_GLASS_BUTTON}`

interface Props {
  product: RecognizedProduct
  // Foto achada na internet; null quando não veio
  photo: File | null
  // A foto não veio porque a cota gratuita da busca acabou
  photoLimited: boolean
  isSaving: boolean
  onCloseAction: () => void
  onAddAction: () => void
  onEditAction: () => void
}

function useObjectUrl(file: File | null) {
  const [url] = useState(() => (file ? URL.createObjectURL(file) : null))
  return url
}

// Resultado da leitura por foto: a foto da internet em cima e uma folha para
// adicionar o produto direto à coleção. Sem foto, um frasco de
// vidro ocupa o lugar dela e um aviso explica como pôr uma foto
export function ProductFound({
  product,
  photo,
  photoLimited,
  isSaving,
  onCloseAction,
  onAddAction,
  onEditAction
}: Props) {
  const photoUrl = useObjectUrl(photo)
  const category = PRODUCT_CATEGORIES.find(item => item.id === product.category)

  return (
    <div
      className={cn(
        'fixed inset-0 z-[110] flex flex-col overflow-hidden text-[#1f2a22] font-sans animate-in fade-in duration-300',
        // Com foto, o fundo atrás da folha é branco: o vidro dela fica claro
        photoUrl ? 'bg-[#fbfcfa]' : SCANNER_BACKGROUND
      )}
    >
      {/* Parte de cima: a foto da internet nítida, com uma moldura de vidro em
          volta do produto. Sem foto, o frasco de vidro e o aviso */}
      <div className="relative flex-1 min-h-0">
        {photoUrl ? (
          <Image src={photoUrl} alt="" fill unoptimized className="object-cover" />
        ) : (
          <>
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-[22%] -translate-x-1/2 w-[200px] h-[200px] rounded-full bg-[#b8e0c4] opacity-50 blur-[50px]"
            />
            <GlassBlobs />
          </>
        )}

        <div className="relative h-full max-w-md mx-auto flex flex-col px-4 pt-[max(18px,env(safe-area-inset-top))] pb-12">
          <header className="flex items-center px-1">
            <button
              type="button"
              onClick={onCloseAction}
              disabled={isSaving}
              aria-label="Fechar e voltar à câmera"
              className={CLOSE_GLASS_BUTTON}
            >
              <X className="w-5 h-5" />
            </button>
            <h1 className="sr-only">Produto encontrado</h1>
          </header>

          <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-6 pt-4">
            {photoUrl && (
              <span
                aria-hidden="true"
                className="w-[74%] max-w-[300px] h-full max-h-[460px] rounded-[44px] border-2 border-white/80 outline outline-1 outline-white/60 outline-offset-[6px] bg-white/[0.06] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.3),inset_0_0_32px_rgba(255,255,255,0.3),0_12px_40px_rgba(0,0,0,0.08)] animate-in fade-in zoom-in-95 duration-500"
              />
            )}
            {!photoUrl && (
              <>
                <GlassBottle className="w-[150px] h-auto max-h-[38dvh] drop-shadow-[0_20px_30px_rgba(47,90,64,0.18)]" />
                <div
                  role="status"
                  className={cn('w-full max-w-[342px] rounded-3xl px-4 py-3.5 flex gap-3', PREMIUM_GLASS)}
                >
                  <span className={cn(GLASS_ICON, 'w-10 h-10')}>
                    <ImageOff className="w-[18px] h-[18px]" aria-hidden="true" />
                  </span>
                  <div className="flex flex-col gap-1">
                    <p className="text-[15px] font-semibold">
                      {photoLimited ? 'Limite de fotos excedido' : 'Não achamos uma foto deste produto'}
                    </p>
                    <p className="text-[13px] leading-relaxed text-[#4a5e51]">
                      {photoLimited
                        ? 'As fotos automáticas acabaram por hoje. Se quiser uma foto, toque em Editar no formulário e adicione a sua.'
                        : 'Se quiser uma foto, toque em Editar no formulário e adicione a sua.'}
                    </p>
                    {photoLimited && (
                      <p className="mt-1 text-xs text-[#4a5e51]">
                        <span className="mr-1 px-2 py-0.5 rounded-full border border-[#b8e0c4] font-semibold text-[#2f5a40]">
                          Premium
                        </span>
                        sempre traz a foto do produto
                      </p>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Sobe de baixo como as outras folhas do app, em vidro branco */}
      <section className={WHITE_SHEET}>
        <div className="max-w-md mx-auto px-[22px] pt-[22px] pb-[max(30px,env(safe-area-inset-bottom))] flex flex-col gap-4">
            <div className="flex items-center gap-3.5">
              <div
                className={cn(
                  'relative w-[84px] h-[84px] shrink-0 rounded-[20px] overflow-hidden flex items-center justify-center',
                  WHITE_GLASS
                )}
              >
                {photoUrl ? (
                  <Image src={photoUrl} alt={product.name} fill unoptimized className="object-contain p-1.5" />
                ) : (
                  <GlassBottle className="w-[46px] h-auto" />
                )}
              </div>
              <div className="min-w-0 flex flex-col gap-1">
                {product.brand && (
                  <p className="text-[13px] text-[#5b6f62] truncate">{product.brand}</p>
                )}
                <p className="font-poppins text-lg font-semibold leading-tight line-clamp-2 text-[#3d5446]">
                  {product.name}
                </p>
                {category && (
                  <span className={cn('self-start mt-0.5 px-2.5 py-0.5 rounded-full text-xs font-semibold text-[#2f5a40]', WHITE_GLASS, 'border')}>
                    {category.label}
                  </span>
                )}
              </div>
            </div>

            <button type="button" onClick={onAddAction} disabled={isSaving} className={ADD_BUTTON}>
              {isSaving ? (
                <Loader2 className="w-[18px] h-[18px] animate-spin" aria-hidden="true" />
              ) : (
                <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
              )}
              {isSaving ? 'Adicionando…' : 'Adicionar à coleção'}
            </button>

            <p className="text-center text-[13px] text-[#5b6f62]">
              Quer mudar algo?{' '}
              <button
                type="button"
                onClick={onEditAction}
                disabled={isSaving}
                className="font-semibold text-[#3a6b4d] underline underline-offset-2"
              >
                Editar no formulário
              </button>
            </p>
        </div>
      </section>
    </div>
  )
}
