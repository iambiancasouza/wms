interface LeafShape {
  width: number
  height: number
  body: string
  vein: string
  fill: string
  // As duas folhas mais escuras ficam mais transparentes no fundo das páginas
  dimOpacity?: number
}

const LEAF_SHAPES: LeafShape[] = [
  {
    width: 100,
    height: 160,
    body: 'M50,0 C70,40 90,80 50,160 C10,80 30,40 50,0 Z',
    vein: 'M50,0 C50,40 50,120 50,160',
    fill: '#7db956'
  },
  {
    width: 120,
    height: 140,
    body: 'M60,0 C90,30 120,70 60,140 C0,70 30,30 60,0 Z',
    vein: 'M60,0 C60,40 60,100 60,140',
    fill: '#6ca744'
  },
  {
    width: 100,
    height: 180,
    body: 'M50,0 C75,45 85,90 50,180 C15,90 25,45 50,0 Z',
    vein: 'M50,0 C50,45 50,135 50,180',
    fill: '#5b9333',
    dimOpacity: 0.5
  },
  {
    width: 80,
    height: 100,
    body: 'M40,0 C60,25 70,50 40,100 C10,50 20,25 40,0 Z',
    vein: 'M40,0 C40,25 40,75 40,100',
    fill: '#4d8326',
    dimOpacity: 0.4
  }
]

export const LEAF_TYPE_COUNT = LEAF_SHAPES.length

// Margem em volta da folha desfocada, para o desfoque não ser cortado na borda
const BLUR_PADDING = 18
const BLUR_AMOUNT = 7

// O desfoque vai dentro do próprio SVG. Com `filter: blur()` no CSS, o Safari
// do iPhone às vezes desenhava um risco rosa na borda da folha desfocada
export function getLeafImage(
  type: number,
  { blur = false, dim = false }: { blur?: boolean; dim?: boolean } = {}
) {
  const shape = LEAF_SHAPES[type % LEAF_SHAPES.length]
  const pad = blur ? BLUR_PADDING : 0
  const viewBox = `${-pad} ${-pad} ${shape.width + pad * 2} ${shape.height + pad * 2}`
  const opacity = dim && shape.dimOpacity ? ` opacity="${shape.dimOpacity}"` : ''
  const filter = blur
    ? `<defs><filter id="b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${BLUR_AMOUNT}"/></filter></defs>`
    : ''
  const group = blur ? ' filter="url(#b)"' : ''

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}"${opacity}>` +
    filter +
    `<g${group}>` +
    `<path d="${shape.body}" fill="${shape.fill}"/>` +
    `<path d="${shape.vein}" fill="none" stroke="${shape.fill}"/>` +
    `</g></svg>`

  return `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}")`
}
