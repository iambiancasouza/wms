// Foto tirada no scanner (modo rótulo ou galeria) esperando o formulário de
// novo produto, que abre em seguida com ela como capa. Fica só na memória da
// aba: a navegação entre as duas telas é do lado do cliente
let pendingPhoto: File | null = null

export function setPendingPhoto(photo: File) {
  pendingPhoto = photo
}

export function peekPendingPhoto() {
  return pendingPhoto
}

export function clearPendingPhoto() {
  pendingPhoto = null
}
