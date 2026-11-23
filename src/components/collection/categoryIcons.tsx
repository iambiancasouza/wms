import type { ComponentType, SVGProps } from 'react'
import {
  Bath,
  Citrus,
  Dna,
  Droplet,
  Droplets,
  Eye,
  FlaskConical,
  GlassWater,
  Microscope,
  ShieldCheck,
  Sparkles,
  Sun,
  Zap
} from 'lucide-react'
import type { ProductCategoryId } from '@/lib/category'

type CategoryIcon = ComponentType<{ className?: string }>

// Boca (não existe no lucide): mesmo traço dos ícones do lucide
function LipsIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M2 12c2.5-3 4.5-5 7-5 1.3 0 2.2.8 3 1.8.8-1 1.7-1.8 3-1.8 2.5 0 4.5 2 7 5-3 3.8-6.2 6-10 6s-7-2.2-10-6Z" />
      <path d="M2 12c4 1 7 1.3 10 1.3s6-.3 10-1.3" />
    </svg>
  )
}

// O Record obriga a ter um ícone para cada categoria de PRODUCT_CATEGORIES
export const CATEGORY_ICONS: Record<ProductCategoryId, CategoryIcon> = {
  limpeza: Droplets,
  tonico: Droplet,
  antioxidante: Citrus,
  tratamento: FlaskConical,
  tretinoina: Dna,
  acido_azelaico: Microscope,
  hidratacao: GlassWater,
  barreira: ShieldCheck,
  olhos: Eye,
  labios: LipsIcon,
  protecao: Sun,
  mascara: Sparkles,
  corporal: Bath,
  beauty_tech: Zap
}
