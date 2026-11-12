'use client'

import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Bell, BellOff, Loader2, Sparkles, X } from 'lucide-react'
import type { Notification } from '@/hooks/useNotifications'

interface Props {
  open: boolean
  notifications: Notification[]
  isLoading: boolean
  onCloseAction: () => void
}

function formatWhen(createdAt: string | null) {
  if (!createdAt) return ''
  return formatDistanceToNow(new Date(createdAt), {
    addSuffix: true,
    locale: ptBR
  })
}

export function NotificationsSheet({
  open,
  notifications,
  isLoading,
  onCloseAction
}: Props) {
  return (
    <>
      <div
        className={`fixed inset-0 bg-black/20 backdrop-blur-sm z-[105] transition-opacity duration-300 ${
          open ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onCloseAction}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="notifications-title"
        className={`fixed top-0 inset-x-0 z-[110] max-h-[85dvh] flex flex-col bg-white/30 backdrop-blur-2xl border-b border-white/60 rounded-b-[34px] shadow-[0_10px_40px_rgba(0,0,0,0.1)] ring-1 ring-inset ring-white/50 transform transition-transform duration-500 ease-out ${
          open ? 'translate-x-0' : 'translate-x-full pointer-events-none'
        }`}
        style={{ paddingTop: 'env(safe-area-inset-top)' }}
      >
        <div className="flex items-center justify-between px-6 pt-6">
          <h2
            id="notifications-title"
            className="text-xl font-bold text-[#3a6b4d] font-poppins"
          >
            Notificações
          </h2>

          <button
            onClick={onCloseAction}
            aria-label="Fechar"
            className="p-2 -mr-2 text-gray-500 hover:text-[#3a6b4d] transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar px-5 pt-5 pb-7">
          {isLoading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="w-6 h-6 animate-spin text-[#5f8c73]" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center text-center py-10 space-y-3">
              <div className="w-14 h-14 rounded-full bg-white/60 flex items-center justify-center">
                <BellOff className="w-6 h-6 text-[#5f8c73]" />
              </div>
              <p className="text-sm text-gray-600 font-medium">
                Nenhuma notificação por aqui ainda.
              </p>
              <p className="text-xs text-gray-500 px-6">
                Ative os lembretes no seu perfil para receber avisos da rotina
                e dos produtos.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {notifications.map(notification => {
                const Icon = notification.type === 'reminder' ? Bell : Sparkles

                return (
                  <li
                    key={notification.id}
                    className={`flex gap-3 rounded-2xl border px-4 py-3 ${
                      notification.read
                        ? 'border-white/70 bg-white/40'
                        : 'border-[#3a6b4d]/20 bg-white/70 shadow-md'
                    }`}
                  >
                    <div className="w-9 h-9 shrink-0 rounded-full bg-[#3a6b4d]/10 flex items-center justify-center">
                      <Icon className="w-4 h-4 text-[#3a6b4d]" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-bold text-[#3a6b4d]">
                          {notification.title}
                        </p>
                        {!notification.read && (
                          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#7eba6b]" />
                        )}
                      </div>
                      <p className="text-sm text-gray-600">
                        {notification.message}
                      </p>
                      <p className="mt-1 text-[11px] text-gray-400">
                        {formatWhen(notification.created_at)}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </>
  )
}
