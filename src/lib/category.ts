// Lista única de categorias de produto: cadastro, edição, registro de rotina e
// filtro da coleção usam esta mesma lista. O `id` é o valor salvo no banco
export const PRODUCT_CATEGORIES = [
  { id: 'limpeza', label: 'Limpeza' },
  { id: 'tonico', label: 'Tônico/Essence' },
  { id: 'antioxidante', label: 'Antioxidante' },
  { id: 'tratamento', label: 'Tratamento/Slow-aging' },
  { id: 'tretinoina', label: 'Tretinoína' },
  { id: 'acido_azelaico', label: 'Ácido azeláico' },
  { id: 'hidratacao', label: 'Hidratante' },
  { id: 'barreira', label: 'Barreira/Reparador' },
  { id: 'olhos', label: 'Área dos olhos' },
  { id: 'labios', label: 'Labial' },
  { id: 'protecao', label: 'Protetor' },
  { id: 'mascara', label: 'Máscara' },
  { id: 'corporal', label: 'Corporal' },
  { id: 'beauty_tech', label: 'Beauty tech device' }
] as const

export type ProductCategoryId = (typeof PRODUCT_CATEGORIES)[number]['id']

export const DEFAULT_PRODUCT_CATEGORY: ProductCategoryId = 'limpeza'

export function normalizeCategoryKey(value: string | null | undefined) {
  return (value ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
}
