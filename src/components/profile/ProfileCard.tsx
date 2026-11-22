'use client'

import { useRef } from 'react'
import Image from 'next/image'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Droplet, Loader2, Pencil, UserRound } from 'lucide-react'
import { AVATAR_ACCEPTED_TYPES } from '@/lib/profile'
import { GLASS_CHIP, GLASS_SURFACE } from '@/components/profile/glass'
import { cn } from '@/lib/utils'

interface Props {
  name: string
  memberSince: string | null
  age: number | null
  skinLabel: string | null
  avatarUrl: string | null
  isUploadingAvatar: boolean
  onEditAction: () => void
  onAvatarSelectAction: (file: File) => void
}

export function ProfileCard({
  name,
  memberSince,
  age,
  skinLabel,
  avatarUrl,
  isUploadingAvatar,
  onEditAction,
  onAvatarSelectAction
}: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const sinceLabel = memberSince
    ? format(new Date(memberSince), "MMMM 'de' yyyy", { locale: ptBR })
    : null

  return (
    <section
      aria-label="Dados do perfil"
      className={cn(
        'relative rounded-[36px] px-5 pt-6 pb-5 flex flex-col items-center gap-3',
        GLASS_SURFACE,
        'bg-[radial-gradient(ellipse_at_center,rgba(95,140,115,0.14)_0%,rgba(255,255,255,0.72)_70%)]'
      )}
    >
      <button
        type="button"
        onClick={onEditAction}
        aria-label="Editar perfil"
        className={`absolute top-3.5 right-3.5 w-11 h-11 rounded-full flex items-center justify-center text-[#5f8c73] active:scale-95 transition-transform ${GLASS_CHIP}`}
      >
        <Pencil className="w-4 h-4" />
      </button>

      {/* Tocar na foto (ou no círculo vazio) abre a galeria para trocar */}
      <div className="relative w-[108px] h-[108px]">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploadingAvatar}
          aria-label={avatarUrl ? 'Trocar foto de perfil' : 'Adicionar foto de perfil'}
          className="block w-full h-full rounded-full p-[3px] bg-gradient-to-br from-white via-[#5f8c73]/35 to-white shadow-[0_12px_30px_rgba(58,107,77,0.12)] active:scale-[0.97] transition-transform disabled:cursor-wait"
        >
          <div className="relative w-full h-full rounded-full overflow-hidden bg-[#f0f5ed] flex items-center justify-center">
            {avatarUrl ? (
              <Image
                src={avatarUrl}
                alt={`Foto de ${name}`}
                fill
                sizes="108px"
                className="object-cover"
              />
            ) : (
              <UserRound className="w-10 h-10 text-[#8ec5a0]" strokeWidth={1.4} />
            )}
            {isUploadingAvatar && (
              <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-[#5f8c73]" />
              </div>
            )}
          </div>
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept={AVATAR_ACCEPTED_TYPES.join(',')}
          className="hidden"
          onChange={event => {
            const file = event.target.files?.[0]
            if (file) onAvatarSelectAction(file)
            event.target.value = ''
          }}
        />
      </div>

      <div className="flex flex-col items-center gap-1 text-center">
        <h2 className="text-2xl font-medium text-[#3a6b4d] font-poppins tracking-tight">
          {name}
        </h2>
        <p className="text-[13px] text-[#4f7a60]">
          {age !== null ? `${age} anos · ` : ''}
          {sinceLabel ? `Skinlover desde ${sinceLabel}` : 'Skinlover'}
        </p>
      </div>

      {skinLabel && (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-[#4f7a60] ${GLASS_CHIP}`}
        >
          <Droplet className="w-3.5 h-3.5" />
          {skinLabel}
        </span>
      )}
    </section>
  )
}
