// Compressão de fotos no próprio aparelho, antes do envio. A foto da câmera
// (3–5 MB, ~4000 px) vira um JPEG de ~100 KB, sem diferença visível no app:
// o maior lugar onde uma foto aparece é o card da coleção (~170×227 px), que
// numa tela 3× pede ~510×680 px reais — 800 px no lado maior cobre isso.
const DEFAULT_MAX_DIMENSION = 800
const JPEG_QUALITY = 0.85
const OUTPUT_TYPE = 'image/jpeg'

function canvasToBlob(canvas: HTMLCanvasElement) {
  return new Promise<Blob | null>(resolve =>
    canvas.toBlob(resolve, OUTPUT_TYPE, JPEG_QUALITY)
  )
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
