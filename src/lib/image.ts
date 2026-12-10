// Compressão de fotos no próprio aparelho, antes do envio. A foto da câmera
// (3–5 MB, ~4000 px) vira um JPEG de algumas centenas de KB, sem diferença
// visível no app: o maior lugar onde uma foto aparece tem ~350 px de largura,
// e 1600 px cobre até a tela cheia de um celular de alta densidade.
const DEFAULT_MAX_DIMENSION = 1600
const JPEG_QUALITY = 0.85
const OUTPUT_TYPE = 'image/jpeg'

function canvasToBlob(canvas: HTMLCanvasElement) {
  return new Promise<Blob | null>(resolve =>
    canvas.toBlob(resolve, OUTPUT_TYPE, JPEG_QUALITY)
  )
}

// Recorta um quadrado da foto (em pixels da foto já girada pelo EXIF) e
// devolve um JPEG de no máximo `maxDimension`. Se não der, devolve a original
export async function cropImage(
  file: File,
  getRect: (width: number, height: number) => { x: number; y: number; size: number },
  maxDimension = DEFAULT_MAX_DIMENSION
): Promise<File> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
    const { x, y, size } = getRect(bitmap.width, bitmap.height)
    const output = Math.min(size, maxDimension)

    const canvas = document.createElement('canvas')
    canvas.width = output
    canvas.height = output
    const context = canvas.getContext('2d')
    if (!context || size <= 0) {
      bitmap.close()
      return file
    }

    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, output, output)
    context.drawImage(bitmap, x, y, size, size, 0, 0, output, output)
    bitmap.close()

    const blob = await canvasToBlob(canvas)
    if (!blob) return file
    const name = file.name.replace(/\.[^.]+$/, '') || 'foto'
    return new File([blob], `${name}-capa.jpg`, { type: OUTPUT_TYPE })
  } catch (error) {
    console.error('Não foi possível recortar a foto:', error)
    return file
  }
}

// Capa sem fundo: só o que está dentro do contorno da embalagem, centralizado
// num quadrado branco. Se não der, devolve a original
export async function cutOutImage(
  file: File,
  outline: { x: number; y: number }[],
  getRect: (width: number, height: number) => { x: number; y: number; size: number },
  maxDimension = DEFAULT_MAX_DIMENSION
): Promise<File> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
    const { x, y, size } = getRect(bitmap.width, bitmap.height)
    const output = Math.min(size, maxDimension)
    const scale = output / size

    const canvas = document.createElement('canvas')
    canvas.width = output
    canvas.height = output
    const context = canvas.getContext('2d')
    if (!context || size <= 0) {
      bitmap.close()
      return file
    }

    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, output, output)

    // Pontos do contorno no quadrado da capa
    context.beginPath()
    outline.forEach((point, index) => {
      const px = (point.x * bitmap.width - x) * scale
      const py = (point.y * bitmap.height - y) * scale
      if (index === 0) context.moveTo(px, py)
      else context.lineTo(px, py)
    })
    context.closePath()
    context.save()
    context.clip()
    context.drawImage(bitmap, -x * scale, -y * scale, bitmap.width * scale, bitmap.height * scale)
    context.restore()
    bitmap.close()

    const blob = await canvasToBlob(canvas)
    if (!blob) return file
    const name = file.name.replace(/\.[^.]+$/, '') || 'foto'
    return new File([blob], `${name}-capa.jpg`, { type: OUTPUT_TYPE })
  } catch (error) {
    console.error('Não foi possível recortar a embalagem:', error)
    return file
  }
}

// Devolve a foto comprimida em JPEG ou, se não der para comprimir (formato
// que o navegador não lê, ou resultado maior que o original), o próprio arquivo
export async function compressImage(
  file: File,
  maxDimension = DEFAULT_MAX_DIMENSION
): Promise<File> {
  if (!file.type.startsWith('image/')) return file

  try {
    // 'from-image' aplica a rotação gravada pela câmera (EXIF), para a foto
    // não ficar deitada
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height))
    const width = Math.round(bitmap.width * scale)
    const height = Math.round(bitmap.height * scale)

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height

    const context = canvas.getContext('2d')
    if (!context) {
      bitmap.close()
      return file
    }

    // JPEG não tem transparência: sem fundo, um PNG transparente ficaria preto
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, width, height)
    context.drawImage(bitmap, 0, 0, width, height)
    bitmap.close()

    const blob = await canvasToBlob(canvas)
    if (!blob || blob.size >= file.size) return file

    const name = file.name.replace(/\.[^.]+$/, '') || 'foto'
    return new File([blob], `${name}.jpg`, { type: OUTPUT_TYPE })
  } catch (error) {
    console.error('Não foi possível comprimir a foto:', error)
    return file
  }
}
