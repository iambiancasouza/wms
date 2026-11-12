'use client'

import { Bell, BellOff, Loader2, Send } from 'lucide-react'
import type { PushStatus } from '@/hooks/usePushNotifications'
import type {
  DEFAULT_NOTIFICATION_PREFERENCES,
  NotificationPreferencesUpdate
} from '@/types/notifications'

interface Props {
  status: PushStatus
  isBusy: boolean
  preferences: typeof DEFAULT_NOTIFICATION_PREFERENCES
  onEnableAction: () => void
  onDisableAction: () => void
  onChangeAction: (changes: NotificationPreferencesUpdate) => void
  onTestAction: () => void
}

const statusMessages: Partial<Record<PushStatus, string>> = {
  unsupported: 'Este navegador não suporta notificações.',
  'needs-install':
    'No iPhone, as notificações só funcionam com o app instalado. Toque no menu do Safari, depois em Compartilhar e em "Adicionar à Tela de Início", e abra o WMS por lá.',
  denied:
    'As notificações estão bloqueadas para este site. Libere nas configurações do navegador e volte aqui.'
}

function Switch({
  checked,
  label,
  onChangeAction
}: {
  checked: boolean
  label: string
  onChangeAction: (checked: boolean) => void
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChangeAction(!checked)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
        checked ? 'bg-[#3a6b4d]' : 'bg-gray-300'
      }`}
    >
      <span
        className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  )
}

function SettingRow({
  title,
  description,
  checked,
  onChangeAction,
  children
}: {
  title: string
  description: string
  checked: boolean
  onChangeAction: (checked: boolean) => void
  children?: React.ReactNode
}) {
  return (
    <div className="rounded-2xl border border-white/80 bg-white/70 px-4 py-3 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-[#3a6b4d]">{title}</p>
          <p className="text-xs text-gray-500">{description}</p>
        </div>
        <Switch checked={checked} label={title} onChangeAction={onChangeAction} />
      </div>
      {checked && children}
    </div>
  )
}

function TimeField({
  label,
  value,
  onChangeAction
}: {
  label: string
  value: string
  onChangeAction: (value: string) => void
}) {
  return (
    <label className="flex-1">
      <span className="block text-[10px] font-black uppercase tracking-[0.2em] text-[#5f8c73]/60 mb-1">
        {label}
      </span>
      <input
        type="time"
        value={value}
        onChange={event => event.target.value && onChangeAction(event.target.value)}
        className="w-full rounded-xl border-2 border-white/80 bg-white/80 px-3 py-2 text-sm font-medium text-gray-600 shadow-sm focus:outline-none focus:border-[#8ec5a0]"
      />
    </label>
  )
}

export function NotificationSettings({
  status,
  isBusy,
  preferences,
  onEnableAction,
  onDisableAction,
  onChangeAction,
  onTestAction
}: Props) {
  const message = statusMessages[status]

  return (
    <section className="rounded-[32px] border border-white/80 bg-white/60 backdrop-blur-md shadow-[0_8px_30px_rgb(0,0,0,0.05)] p-5 space-y-4">
      <div className="flex items-center gap-2">
        <Bell className="w-4 h-4 text-[#5f8c73]" />
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#5f8c73]/60">
          Notificações
        </p>
      </div>

      {status === 'checking' && (
        <div className="flex justify-center py-4">
          <Loader2 className="w-5 h-5 animate-spin text-[#5f8c73]" />
        </div>
      )}

      {message && <p className="text-sm text-gray-500">{message}</p>}

      {status === 'disabled' && (
        <>
          <p className="text-sm text-gray-500">
            Receba lembretes da sua rotina, avisos quando sua sequência estiver
            em risco e quando um produto estiver perto de vencer.
          </p>
          <button
            onClick={onEnableAction}
            disabled={isBusy}
            className="w-full h-12 flex items-center justify-center gap-2 bg-[#3a6b4d] hover:bg-[#2a4f3a] text-white rounded-2xl font-bold shadow-lg shadow-[#3a6b4d]/20 transition-transform active:scale-95 disabled:opacity-70"
          >
            {isBusy ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Bell className="w-5 h-5" />
            )}
            Ativar notificações
          </button>
        </>
      )}

      {status === 'enabled' && (
        <>
          <div className="space-y-3">
            <SettingRow
              title="Lembrete da rotina"
              description="Avisa se a rotina ainda não foi feita no horário"
              checked={preferences.routine_reminders}
              onChangeAction={checked =>
                onChangeAction({ routine_reminders: checked })
              }
            >
              <div className="flex gap-3 pt-3">
                <TimeField
                  label="Manhã"
                  value={preferences.morning_time}
                  onChangeAction={value => onChangeAction({ morning_time: value })}
                />
                <TimeField
                  label="Noite"
                  value={preferences.night_time}
                  onChangeAction={value => onChangeAction({ night_time: value })}
                />
              </div>
            </SettingRow>

            <SettingRow
              title="Sequência em risco"
              description="Aviso às 19h se você ainda não registrou nada no dia"
              checked={preferences.streak_reminders}
              onChangeAction={checked =>
                onChangeAction({ streak_reminders: checked })
              }
            />

            <SettingRow
              title="Produtos perto de vencer"
              description="Aviso 30 dias e 7 dias antes da validade"
              checked={preferences.expiry_reminders}
              onChangeAction={checked =>
                onChangeAction({ expiry_reminders: checked })
              }
            />
          </div>

          <div className="flex gap-3 pt-1">
            <button
              onClick={onTestAction}
              disabled={isBusy}
              className="flex-1 h-11 flex items-center justify-center gap-2 bg-white/70 border border-white text-[#3a6b4d] hover:bg-white rounded-2xl font-bold text-sm shadow-md transition-all active:scale-95 disabled:opacity-70"
            >
              <Send className="w-4 h-4" />
              Enviar teste
            </button>
            <button
              onClick={onDisableAction}
              disabled={isBusy}
              className="flex-1 h-11 flex items-center justify-center gap-2 bg-white/70 border border-white text-gray-500 hover:bg-white rounded-2xl font-bold text-sm shadow-md transition-all active:scale-95 disabled:opacity-70"
            >
              <BellOff className="w-4 h-4" />
              Desativar
            </button>
          </div>
        </>
      )}
    </section>
  )
}
