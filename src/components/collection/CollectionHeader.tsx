'use client'

import { useState, Suspense, useCallback, memo } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import {
  Bath,
  CalendarClock,
  ChevronDown,
  CircleCheck,
  Citrus,
  Dna,
  Droplet,
  Droplets,
  Eye,
  FlaskConical,
  GlassWater,
  LayoutGrid,
  Microscope,
  Search,
  ShieldCheck,
  Sun,
  Zap
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { AddMenu } from '@/components/collection/AddMenu'
import { PageHeader } from '@/components/layout/PageHeader'
import { GLASS_CHIP } from '@/components/profile/glass'
import {
  FilterSheet,
  type FilterOption
} from '@/components/collection/FilterSheet'
import { PROCEDURE_STATUS_PARAM } from '@/lib/procedure'

const SEGMENT_ACTIVE_CLASS =
  'bg-white text-[#3a6b4d] shadow-[0_2px_8px_rgba(58,107,77,0.12),inset_0_1px_0_#ffffff]'
const SEGMENT_INACTIVE_CLASS = 'text-[#3a6b4d]/55 hover:text-[#3a6b4d]'

const PRODUCT_FILTERS: FilterOption[] = [
  { id: 'all', label: 'Todos', icon: LayoutGrid },
  { id: 'limpeza', label: 'Limpeza', icon: Droplets },
  { id: 'tonico', label: 'Tônico/Essence', icon: Droplet },
  { id: 'hidratacao', label: 'Hidratação', icon: GlassWater },
  { id: 'antioxidante', label: 'Antioxidante', icon: Citrus },
  { id: 'tratamento', label: 'Tratamento/Slow-aging', icon: FlaskConical },
  { id: 'tretinoina', label: 'Tretinoína', icon: Dna },
  { id: 'acido_azelaico', label: 'Ácido azeláico', icon: Microscope },
  { id: 'barreira', label: 'Barreira/Reparador', icon: ShieldCheck },
  { id: 'protecao', label: 'Protetor', icon: Sun },
  { id: 'olhos', label: 'Área dos olhos', icon: Eye },
  { id: 'corporal', label: 'Corporal', icon: Bath },
  { id: 'beauty_tech', label: 'Beauty tech device', icon: Zap }
]

const PROCEDURE_FILTERS: FilterOption[] = [
  { id: 'all', label: 'Todos', icon: LayoutGrid },
  { id: 'upcoming', label: 'Próximos', icon: CalendarClock },
  { id: 'done', label: 'Realizados', icon: CircleCheck }
]

function SegmentButton({
  label,
  isActive,
  isFilterOpen,
  onActiveClickAction,
  onSelectAction
}: {
  label: string
  isActive: boolean
  isFilterOpen: boolean
  onActiveClickAction: () => void
  onSelectAction: () => void
}) {
  return (
    <button
      type="button"
      onClick={isActive ? onActiveClickAction : onSelectAction}
      aria-expanded={isActive ? isFilterOpen : undefined}
      aria-haspopup={isActive ? 'dialog' : undefined}
      className={`relative h-11 text-sm font-bold rounded-full transition-all duration-300 flex items-center justify-center ${
        isActive ? SEGMENT_ACTIVE_CLASS : SEGMENT_INACTIVE_CLASS
      }`}
    >
      {label}
      {isActive && (
        <ChevronDown
          className={`ml-1.5 w-4 h-4 transition-transform duration-300 ${isFilterOpen ? 'rotate-180' : ''}`}
        />
      )}
    </button>
  )
}

function CollectionHeaderContent() {
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()

  const [isFilterOpen, setIsFilterOpen] = useState(false)

  const isProducts = pathname.includes('/collection/products')
  const isProcedures = pathname.includes('/collection/procedures')
  const isNewItem =
    pathname.includes('/collection/newProduct') ||
    pathname.includes('/collection/newProcedure')

  const filterParam = isProcedures ? PROCEDURE_STATUS_PARAM : 'category'
  const currentFilter = searchParams.get(filterParam) || 'all'

  const handleSearch = useCallback(
    (term: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (term) params.set('q', term)
      else params.delete('q')
      router.replace(`${pathname}?${params.toString()}`)
    },
    [pathname, router, searchParams]
  )

  const handleFilterSelect = useCallback(
    (filterId: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (filterId === 'all') params.delete(filterParam)
      else params.set(filterParam, filterId)
      const query = params.toString()
      router.replace(query ? `${pathname}?${query}` : pathname)
      setTimeout(() => setIsFilterOpen(false), 150)
    },
    [filterParam, pathname, router, searchParams]
  )

  const toggleFilter = useCallback(() => {
    setIsFilterOpen(prev => !prev)
  }, [])

  const closeFilter = useCallback(() => {
    setIsFilterOpen(false)
  }, [])

  if (isNewItem) return null

  return (
    <>
      <div className="pt-2 pb-6 w-full z-10">
        <div className="container mx-auto px-5 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <PageHeader
            title="Minha Coleção"
            subtitle="Seus produtos e procedimentos."
            className="self-start md:self-auto"
          />

          <div className="flex items-center gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#3a6b4d]/70" />
              <Input
                placeholder="Buscar..."
                className="w-full h-10 pl-10 rounded-full border-none bg-white/80 shadow-sm placeholder:text-gray-400 focus:ring-[#3a6b4d]/10 text-sm transition-all hover:bg-white"
                defaultValue={searchParams.get('q')?.toString()}
                onChange={e => handleSearch(e.target.value)}
              />
            </div>
            <AddMenu current={isProcedures ? 'procedure' : 'product'} />
          </div>
        </div>

        <div className="container mx-auto px-5">
          <div
            className={`w-full p-1 rounded-full grid grid-cols-2 gap-1 relative z-20 ${GLASS_CHIP}`}
          >
            <SegmentButton
              label="Produtos"
              isActive={isProducts}
              isFilterOpen={isFilterOpen}
              onActiveClickAction={toggleFilter}
              onSelectAction={() => router.push('/collection/products')}
            />
            <SegmentButton
              label="Procedimentos"
              isActive={isProcedures}
              isFilterOpen={isFilterOpen}
              onActiveClickAction={toggleFilter}
              onSelectAction={() => router.push('/collection/procedures')}
            />
          </div>
        </div>
      </div>

      <FilterSheet
        isOpen={isFilterOpen && (isProducts || isProcedures)}
        title={isProcedures ? 'Filtrar procedimentos' : 'Filtrar produtos'}
        subtitle={
          isProcedures
            ? 'Veja as sessões pela situação'
            : 'Escolha uma categoria da sua coleção'
        }
        options={isProcedures ? PROCEDURE_FILTERS : PRODUCT_FILTERS}
        currentId={currentFilter}
        onCloseAction={closeFilter}
        onSelectAction={handleFilterSelect}
      />
    </>
  )
}

export const CollectionHeader = memo(function CollectionHeader() {
  return (
    <Suspense
      fallback={<div className="h-[120px] w-full bg-gray-50 animate-pulse" />}
    >
      <CollectionHeaderContent />
    </Suspense>
  )
})
