'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import { Calendar, Loader2, Trash2, Upload, X } from 'lucide-react'
import { DeleteAccountModal } from '@/components/modals/DeleteAccountModal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { MultiSelect } from '@/components/ui/multi-select'
import {
  AVATAR_ACCEPTED_TYPES,
  capitalize,
  CONCERN_OPTIONS,
  SKIN_TYPE_OPTIONS
} from '@/lib/profile'
import type { ProfileFormData } from '@/types/profile'
import { formatDateKey } from '@/lib/date'

interface Props {
  open: boolean
  initialData: ProfileFormData
  avatarUrl: string | null
  isSaving: boolean
  isDeletingAccount: boolean
  onCloseAction: () => void
  onSubmitAction: (data: ProfileFormData, avatarFile: File | null) => void
  onDeleteAccountAction: () => void
}

function EditProfileModalContent({
  initialData,
  avatarUrl,
  isSaving,
  isDeletingAccount,
  onCloseAction,
  onSubmitAction,
  onDeleteAccountAction
}: Omit<Props, 'open'>) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [form, setForm] = useState<ProfileFormData>(initialData)
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const closeDelete = useCallback(() => setIsDeleteOpen(false), [])

  const previewUrl = useMemo(
    () => (avatarFile ? URL.createObjectURL(avatarFile) : null),
    [avatarFile]
  )

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  const shownAvatar = previewUrl ?? avatarUrl

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 glass-overlay animate-in fade-in duration-300">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-profile-title"
        className="bg-white/90 backdrop-blur-xl rounded-[32px] w-full max-w-lg shadow-2xl border border-gray-100 relative flex flex-col h-[85dvh] max-h-[85dvh]"
      >
        <div className="flex items-center justify-between px-6 py-3 border-b-2 border-gray-100 rounded-t-[32px] z-10 shrink-0">
          <h2
            id="edit-profile-title"
            className="text-xl font-bold text-[#3a6b4d] font-poppins"
          >
            Editar Perfil
          </h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={onCloseAction}
            aria-label="Fechar"
            className="rounded-full hover:bg-gray-100 h-8 w-8 text-gray-500"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="p-6 overflow-y-auto custom-scrollbar">
          <form
            onSubmit={event => {
              event.preventDefault()
              onSubmitAction(form, avatarFile)
            }}
            className="space-y-6"
          >
            <div className="flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Trocar foto de perfil"
                className="relative w-28 h-28 rounded-full border-2 border-dashed border-[#8ec5a0] bg-[#f9fbf8] flex items-center justify-center overflow-hidden hover:opacity-80 active:scale-95 transition-all shadow-sm group"
              >
                {shownAvatar ? (
                  <Image
                    src={shownAvatar}
                    alt="Prévia da foto de perfil"
                    fill
                    sizes="112px"
                    className="object-cover"
                    unoptimized={Boolean(previewUrl)}
                  />
                ) : (
                  <Upload className="w-8 h-8 text-[#5a9e74] group-hover:scale-110 transition-transform" />
                )}
              </button>
              <span className="text-[11px] text-gray-400">
                JPG, PNG ou WebP, até 5 MB
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept={AVATAR_ACCEPTED_TYPES.join(',')}
                className="hidden"
                onChange={event => setAvatarFile(event.target.files?.[0] ?? null)}
              />
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <Label
                  htmlFor="profile-name"
                  className="text-[#3a6b4d] text-xs font-semibold uppercase tracking-wider pl-1"
                >
                  Nome
                </Label>
                <Input
                  id="profile-name"
                  value={form.fullName}
                  autoComplete="name"
                  onChange={event =>
                    setForm({ ...form, fullName: event.target.value })
                  }
                  className="rounded-xl border-gray-200 bg-gray-50/50 h-11 text-sm w-full focus-visible:ring-[#3a6b4d]"
                />
              </div>
              <div className="space-y-1">
                <Label
                  htmlFor="profile-birth"
                  className="text-[#3a6b4d] text-xs font-semibold uppercase tracking-wider pl-1"
                >
                  Data de nascimento
                </Label>
                <div className="relative w-full">
                  <Input
                    id="profile-birth"
                    type="date"
                    value={form.birthDate}
                    max={formatDateKey(new Date())}
                    onChange={event =>
                      setForm({ ...form, birthDate: event.target.value })
                    }
                    className="rounded-xl border-gray-200 bg-gray-50/50 h-12 text-xs pl-10 w-full appearance-none focus-visible:ring-[#3a6b4d]"
                  />
                  <Calendar className="absolute left-3 top-4 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <MultiSelect
                label="Tipo de pele"
                options={SKIN_TYPE_OPTIONS}
                selected={form.skinTypes}
                placeholder="Selecione seu tipo de pele"
                formatOptionAction={capitalize}
                onChangeAction={skinTypes => setForm({ ...form, skinTypes })}
              />

              <MultiSelect
                label="Preocupações"
                options={CONCERN_OPTIONS}
                selected={form.concerns}
                placeholder="Selecione suas preocupações"
                formatOptionAction={capitalize}
                onChangeAction={concerns => setForm({ ...form, concerns })}
              />
            </div>

            <div className="pt-4 mt-6 border-t border-gray-100 flex flex-col-reverse gap-3 min-[360px]:flex-row">
              <Button
                type="button"
                variant="glass"
                className="w-full min-[360px]:w-auto min-[360px]:flex-1 h-12"
                onClick={onCloseAction}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                variant="primary"
                className="w-full min-[360px]:w-auto min-[360px]:flex-[2] h-12"
                disabled={isSaving}
              >
                {isSaving ? (
                  <Loader2 className="animate-spin h-5 w-5" />
                ) : (
                  'Salvar Alterações'
                )}
              </Button>
            </div>

            <div className="mt-8 pt-5 border-t border-gray-100 text-center">
              <button
                type="button"
                onClick={() => setIsDeleteOpen(true)}
                className="inline-flex items-center gap-1.5 py-2 text-xs font-semibold text-red-500 hover:text-red-600"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Excluir minha conta
              </button>
            </div>
          </form>
        </div>
      </div>

      {isDeleteOpen && (
        <DeleteAccountModal
          isDeleting={isDeletingAccount}
          onCloseAction={closeDelete}
          onConfirmAction={onDeleteAccountAction}
        />
      )}
    </div>
  )
}

export function EditProfileModal({ open, ...props }: Props) {
  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [open])

  if (!open) return null
  return <EditProfileModalContent {...props} />
}
