'use client'

import { Suspense, useEffect, useState, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Sparkles, Upload, Loader2, ChevronLeft, Calendar } from 'lucide-react'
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
import { showToast } from '@/providers/ToasterProvider'
import { useAuth } from '@/providers/UserAuthProvider'
import { StaticLeaves } from '@/components/layout/staticLeaves'
import { createProduct } from '@/services/product.service'
import { contributeToCatalog } from '@/services/catalog.service'
import { DEFAULT_PRODUCT_CATEGORY, PRODUCT_CATEGORIES } from '@/lib/category'
import { parsePrice, maskPrice } from '@/lib/price'
import { formatDateKey } from '@/lib/date'
import { isValidBarcode, normalizeBarcode } from '@/lib/catalog'
import { clearPendingPhoto, peekPendingPhoto } from '@/lib/pending-photo'

interface ProductFormData {
  name: string
  brand: string
  category: string
  usage_frequency: UsageFrequency
  quantity: number | ''
  price: string
  opened_at: string
  expiry_date: string
  review: string
  status: ProductStatus
}

const CATEGORY_IDS = new Set<string>(PRODUCT_CATEGORIES.map(category => category.id))

// Só aceita fotos do catálogo no Storage do próprio app (as únicas que o
// next/image carrega); qualquer outro endereço na URL é ignorado
function getCatalogImage(value: string | null) {
  const storageUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  if (!value || !storageUrl) return null
  return value.startsWith(`${storageUrl}/storage/v1/object/public/catalog/`)
    ? value
    : null
}

// Vindo do scanner, a URL traz o código lido e o que já se sabe do produto
function usePrefill() {
  const searchParams = useSearchParams()
  const barcode = normalizeBarcode(searchParams.get('barcode') ?? '')
  const category = searchParams.get('category') ?? ''

  return {
    barcode: isValidBarcode(barcode) ? barcode : null,
    name: searchParams.get('name') ?? '',
    brand: searchParams.get('brand') ?? '',
    category: CATEGORY_IDS.has(category) ? category : DEFAULT_PRODUCT_CATEGORY,
    image: getCatalogImage(searchParams.get('image')),
    // Foto tirada no scanner (câmera ou galeria)
    hasPhoto: searchParams.get('photo') === '1',
    // Nome, marca e categoria lidos da foto pela IA: a pessoa confere
    fromAi: searchParams.get('ai') === '1'
  }
}

function NewProductForm() {
  const router = useRouter()
  const { user } = useAuth()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const prefill = usePrefill()

  const [isLoading, setIsLoading] = useState(false)
  const [scannerPhoto] = useState(() =>
    prefill.hasPhoto ? peekPendingPhoto() : null
  )
  const [imageFile, setImageFile] = useState<File | null>(scannerPhoto)
  const [imagePreview, setImagePreview] = useState<string | null>(() =>
    scannerPhoto ? URL.createObjectURL(scannerPhoto) : prefill.image
  )

  useEffect(() => {
    clearPendingPhoto()
  }, [])

  const [formData, setFormData] = useState<ProductFormData>({
    name: prefill.name,
    brand: prefill.brand,
    category: prefill.category,
    usage_frequency: 'both',
    quantity: 1,
    price: '',
    opened_at: '',
    expiry_date: '',
    review: '',
    status: 'closed'
  })

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      setImagePreview(URL.createObjectURL(file))
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      if (!user) throw new Error('Usuário não autenticado')

      await createProduct(
        user.id,
        {
          name: formData.name,
          brand: formData.brand,
          category: formData.category,
          usage_frequency: formData.usage_frequency,
          quantity: Number(formData.quantity) > 0 ? Number(formData.quantity) : 1,
          price: parsePrice(formData.price),
          status: formData.status,
          opened_at: formData.opened_at || null,
          expiry_date: formData.expiry_date || null,
          paused_at: null,
          review: formData.review || null,
          is_favorite: false,
          barcode: prefill.barcode
        },
        imageFile ?? prefill.image
      )

      // Código que nenhuma base conhecia: a próxima leitura já reconhece
      if (prefill.barcode) {
        void contributeToCatalog({
          barcode: prefill.barcode,
          name: formData.name,
          brand: formData.brand,
          category: formData.category
        })
      }

      showToast.success('Produto salvo!')
      router.push('/collection/products')
      router.refresh()
    } catch (error) {
      console.error(error)
      showToast.error('Erro ao salvar')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-3 max-w-lg relative">
      <StaticLeaves />

      {prefill.fromAi ? (
        <SourceHeader icon={Sparkles}>Lido pela IA: confira</SourceHeader>
      ) : (
        <div className="flex items-center gap-2 mb-6 relative z-10">
          <Link href="/collection/products">
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full hover:bg-white/50 -ml-2"
            >
              <ChevronLeft className="w-6 h-6 text-[#3a6b4d]" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-bold text-[#3a6b4d]">Novo Produto</h1>
            {prefill.barcode && (
              <p className="text-xs text-gray-500">
                Código de barras {prefill.barcode}
              </p>
            )}
          </div>
        </div>
      )}

      <div className={FORM_CARD_CLASS}>
        <form onSubmit={handleSave} className="space-y-6">
          {prefill.fromAi && imagePreview ? (
            <CoverHeader
              imageUrl={imagePreview}
              onPickPhotoAction={() => fileInputRef.current?.click()}
              text="A capa que você escolheu. Toque na câmera para trocar."
            />
          ) : (
            <div className="flex justify-center">
              <div
                onClick={() => fileInputRef.current?.click()}
                className="relative w-28 h-28 rounded-3xl border-2 border-dashed border-[#8ec5a0] bg-[#f9fbf8] flex flex-col items-center justify-center cursor-pointer overflow-hidden hover:opacity-80 active:scale-95 transition-all shadow-sm group"
              >
                {imagePreview ? (
                  <Image
                    src={imagePreview}
                    alt="Preview"
                    fill
                    className="object-cover"
                  />
                ) : (
                  <Upload className="w-8 h-8 text-[#5a9e74] mb-1 group-hover:scale-110 transition-transform" />
                )}
              </div>
            </div>
          )}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageChange}
            accept="image/*"
            className="hidden"
          />

          <div className="space-y-3">
            <div className="space-y-1">
              <FieldLabel>Nome</FieldLabel>
              <Input
                value={formData.name}
                onChange={e =>
                  setFormData({ ...formData, name: e.target.value })
                }
                required
                placeholder="Ex: Gel de Limpeza"
                className={FIELD_CLASS}
              />
            </div>
            <div className="space-y-1">
              <FieldLabel>Marca</FieldLabel>
              <Input
                value={formData.brand}
                onChange={e =>
                  setFormData({ ...formData, brand: e.target.value })
                }
                required
                placeholder="Ex: CeraVe"
                className={FIELD_CLASS}
              />
            </div>
          </div>

          <div className="flex gap-4 items-end">
            <div className="space-y-1 flex-[1.5]">
              <FieldLabel>Categoria</FieldLabel>
              <select
                className={SELECT_CLASS}
                value={formData.category}
                onChange={e =>
                  setFormData({ ...formData, category: e.target.value })
                }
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
                value={formData.usage_frequency}
                onChangeAction={usage_frequency =>
                  setFormData({ ...formData, usage_frequency })
                }
              />
            </div>
          </div>

          <div className="flex gap-3">
            <div className="space-y-1 flex-1">
              <Label className="text-[#3a6b4d] text-xs font-semibold uppercase pl-1">
                Quantidade
              </Label>
              <Input
                type="number"
                min="1"
                placeholder="1"
                value={formData.quantity}
                onFocus={() => setFormData({ ...formData, quantity: '' })}
                onChange={e =>
                  setFormData({
                    ...formData,
                    quantity: parseInt(e.target.value) || 0
                  })
                }
                className="rounded-xl border-gray-200 bg-gray-50/50 h-12 text-center w-full focus-visible:ring-[#3a6b4d]"
              />
            </div>

            <div className="space-y-1 flex-[1.5]">
              <Label className="text-[#3a6b4d] text-xs font-semibold uppercase pl-1">
                Valor Pago
              </Label>
              <div className="relative">
                <Input
                  type="text"
                  inputMode="numeric"
                  placeholder="R$ 0,00"
                  value={formData.price}
                  onChange={e =>
                    setFormData({
                      ...formData,
                      price: maskPrice(e.target.value)
                    })
                  }
                  className="rounded-xl border-gray-200 bg-gray-50/50 h-12 text-sm px-4 w-full focus-visible:ring-[#3a6b4d]"
                />
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-[#3a6b4d] text-xs font-semibold uppercase tracking-wider pl-1">
              Estado Inicial
            </Label>
            <StatusToggle
              value={formData.status}
              onChangeAction={status =>
                setFormData({
                  ...formData,
                  status,
                  opened_at:
                    status === 'open'
                      ? formData.opened_at || formatDateKey(new Date())
                      : formData.opened_at
                })
              }
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1 relative">
              <Label
                className={`text-xs font-semibold uppercase pl-1 transition-colors ${formData.status === 'closed' ? 'text-gray-400' : 'text-[#3a6b4d]'}`}
              >
                Data de Abertura
              </Label>
              <div className="relative w-full">
                <Input
                  type="date"
                  disabled={formData.status === 'closed'}
                  value={formData.opened_at}
                  onChange={e =>
                    setFormData({ ...formData, opened_at: e.target.value })
                  }
                  className={`rounded-xl border h-12 text-xs pl-10 w-full appearance-none transition-all ${formData.status === 'closed' ? 'bg-gray-100/50 text-gray-300 border-gray-100 cursor-not-allowed' : 'bg-gray-50/50 border-gray-200 text-gray-700 focus-visible:ring-[#3a6b4d]'}`}
                />
                <Calendar
                  className={`absolute left-3 top-4 w-4 h-4 pointer-events-none transition-colors ${formData.status === 'closed' ? 'text-gray-300' : 'text-gray-400'}`}
                />
              </div>
            </div>

            <div className="space-y-1 relative">
              <Label className="text-[#3a6b4d] text-xs font-semibold uppercase pl-1">
                Validade
              </Label>
              <div className="relative w-full">
                <Input
                  type="date"
                  value={formData.expiry_date}
                  onChange={e =>
                    setFormData({ ...formData, expiry_date: e.target.value })
                  }
                  className="rounded-xl border-gray-200 bg-gray-50/50 h-12 text-xs pl-10 w-full appearance-none focus-visible:ring-[#3a6b4d]"
                />
                <Calendar className="absolute left-3 top-4 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <Label className="text-[#3a6b4d] text-xs font-semibold uppercase pl-1">
              Notas
            </Label>
            <textarea
              className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-4 text-sm focus:ring-2 focus:ring-[#3a6b4d] outline-none min-h-[100px] resize-none text-gray-700 placeholder:text-gray-400 transition-all"
              placeholder="Alguma nota sobre o produto? Aqui é o lugar!"
              value={formData.review}
              onChange={e =>
                setFormData({ ...formData, review: e.target.value })
              }
            />
          </div>

          <div className="pt-2 flex flex-col-reverse gap-3 min-[360px]:flex-row">
            <Link href="/collection/products" className="w-full min-[360px]:flex-1">
              <Button
                type="button"
                variant="glass"
                className="w-full h-12"
              >
                Cancelar
              </Button>
            </Link>
            <Button
              type="submit"
              variant="primary"
              className="w-full min-[360px]:w-auto min-[360px]:flex-[2] h-12"
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="animate-spin mr-2 h-4 w-4" />
              ) : (
                'Salvar Produto'
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

// useSearchParams precisa de Suspense para a página poder ser pré-renderizada
export default function NewProductPage() {
  return (
    <Suspense>
      <NewProductForm />
    </Suspense>
  )
}
