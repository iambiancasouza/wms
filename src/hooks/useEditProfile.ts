'use client'

import { useCallback, useState } from 'react'
import {
  updateAvatarUrl,
  updateProfile,
  uploadAvatar
} from '@/services/profile.service'
import type { ProfileFormData } from '@/types/profile'

export function useEditProfile(
  userId?: string,
  onSavedAction?: () => Promise<void>
) {
  const [isSaving, setIsSaving] = useState(false)
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false)

  const save = useCallback(
    async (data: ProfileFormData, avatarFile?: File | null) => {
      if (!userId) throw new Error('Usuário não autenticado')

      setIsSaving(true)
      try {
        const avatarUrl = avatarFile
          ? await uploadAvatar(userId, avatarFile)
          : undefined

        await updateProfile(userId, data, avatarUrl)
        await onSavedAction?.()
      } finally {
        setIsSaving(false)
      }
    },
    [onSavedAction, userId]
  )

  // Troca só a foto, direto pelo botão de câmera do cartão
  const changeAvatar = useCallback(
    async (file: File) => {
      if (!userId) throw new Error('Usuário não autenticado')

      setIsUploadingAvatar(true)
      try {
        const avatarUrl = await uploadAvatar(userId, file)
        await updateAvatarUrl(userId, avatarUrl)
        await onSavedAction?.()
      } finally {
        setIsUploadingAvatar(false)
      }
    },
    [onSavedAction, userId]
  )

  return { isSaving, isUploadingAvatar, save, changeAvatar }
}
