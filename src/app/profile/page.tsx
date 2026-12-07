'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { LogOut } from 'lucide-react'
import { getCopyrightText, PRIVACY_PATH, TERMS_PATH } from '@/lib/legal'
import { SITE_NAME } from '@/lib/site'
import { StaticLeaves } from '@/components/layout/staticLeaves'
import { PageHeader } from '@/components/layout/PageHeader'
import { NotificationSettings } from '@/components/profile/NotificationSettings'
import { ProfileCard } from '@/components/profile/ProfileCard'
import { ProfileStatsCarousel } from '@/components/profile/ProfileStatsCarousel'
import { ProfileMenu } from '@/components/profile/ProfileMenu'
import { ProfileHistory } from '@/components/profile/ProfileHistory'
import { TopProducts } from '@/components/profile/TopProducts'
import { EditProfileModal } from '@/components/modals/EditProfileModal'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useAuth } from '@/providers/UserAuthProvider'
import { showToast } from '@/providers/ToasterProvider'
import { deleteAccount } from '@/services/account.service'
import { AvatarError } from '@/services/profile.service'
import { usePushNotifications, type PushStatus } from '@/hooks/usePushNotifications'
import { useNotificationPreferences } from '@/hooks/useNotificationPreferences'
import { useProfileStats } from '@/hooks/useProfileStats'
import { useEditProfile } from '@/hooks/useEditProfile'
import { formatSkinTypes, getAge } from '@/lib/profile'
import { NotificationPreferencesUpdate } from '@/types/notifications'
import type { ProfileFormData } from '@/types/profile'

const NOTIFICATION_STATUS_LABEL: Record<PushStatus, string> = {
  checking: '',
  unsupported: 'Indisponível',
  'needs-install': 'Instale o app',
  denied: 'Bloqueadas',
  disabled: 'Desativadas',
  enabled: 'Ativas'
}

export default function ProfilePage() {
  const router = useRouter()
  const { user, profile, userName, supabase, refreshProfile, isLoading } =
    useAuth()
  const isLoggedIn = Boolean(user)

  const push = usePushNotifications(user?.id)
  const { preferences, updatePreferences } = useNotificationPreferences(
    user?.id
  )
  const { stats, isLoading: isLoadingStats } = useProfileStats(user?.id)
  const { isSaving, isUploadingAvatar, save, changeAvatar } = useEditProfile(
    user?.id,
    refreshProfile
  )

  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false)
  // Fica verdadeiro até sair da página, para não cair no redirecionamento ao login
  const [isDeletingAccount, setIsDeletingAccount] = useState(false)

  const displayName = profile?.full_name || userName
  const birthDate = profile?.birth_date ? String(profile.birth_date) : ''

  const initialFormData = useMemo<ProfileFormData>(
    () => ({
      fullName: displayName === 'Visitante' ? '' : displayName,
      birthDate: birthDate.slice(0, 10),
      skinTypes: profile?.skin_type ?? [],
      concerns: profile?.concerns ?? []
    }),
    [birthDate, displayName, profile?.concerns, profile?.skin_type]
  )

  useEffect(() => {
    if (!isLoading && !user && !isDeletingAccount) router.replace('/auth/login')
  }, [isDeletingAccount, isLoading, router, user])

  const handleDeleteAccount = async () => {
    setIsDeletingAccount(true)
    try {
      await deleteAccount()
      setIsEditOpen(false)
      showToast.default('Sua conta foi excluída.')
      router.replace('/')
    } catch (error) {
      console.error('Erro ao excluir a conta:', error)
      showToast.error('Não foi possível excluir a conta. Tente novamente.')
      setIsDeletingAccount(false)
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.replace('/auth/login')
  }

  const handleAvatarSelect = async (file: File) => {
    try {
      await changeAvatar(file)
      showToast.success('Foto atualizada!')
    } catch (error) {
      console.error('Erro ao enviar foto:', error)
      showToast.error(
        error instanceof AvatarError
          ? error.message
          : 'Não foi possível enviar a foto.'
      )
    }
  }

  const handleSaveProfile = useCallback(
    async (data: ProfileFormData, avatarFile: File | null) => {
      try {
        await save(data, avatarFile)
        setIsEditOpen(false)
        showToast.success('Perfil atualizado!')
      } catch (error) {
        console.error('Erro ao salvar perfil:', error)
        showToast.error(
          error instanceof AvatarError
            ? error.message
            : 'Não foi possível salvar o perfil.'
        )
      }
    },
    [save]
  )

  const handleEnableNotifications = async () => {
    try {
      const enabled = await push.enable()
      if (!enabled) return

      await updatePreferences()
      showToast.success('Notificações ativadas!')
    } catch (error) {
      console.error('Erro ao ativar notificações:', error)
      showToast.error('Não foi possível ativar as notificações.')
    }
  }

  const handleDisableNotifications = async () => {
    try {
      await push.disable()
      showToast.success('Notificações desativadas neste aparelho.')
    } catch (error) {
      console.error('Erro ao desativar notificações:', error)
      showToast.error('Não foi possível desativar as notificações.')
    }
  }

  const handleChangePreferences = async (
    changes: NotificationPreferencesUpdate
  ) => {
    try {
      await updatePreferences(changes)
    } catch (error) {
      console.error('Erro ao salvar preferências:', error)
      showToast.error('Não foi possível salvar sua preferência.')
    }
  }

  return (
    // -mb-6 desconta parte do pb-28 do ClientLayout: o copyright termina
    // ~12px acima da navbar quando a página rola até o fim
    <div className="relative min-h-screen overflow-hidden bg-[#f0f5ed] -mb-6">
      <div className="fixed inset-0 pointer-events-none z-0">
        <StaticLeaves fadeTop opacity={0.7} />
      </div>

      <div className="relative z-10 container mx-auto px-5 pt-2">
        <div className="w-full max-w-3xl mx-auto flex flex-col gap-4">
          <PageHeader
            title="Meu Perfil"
            subtitle="Suas informações e preferências."
          />

          {isLoading || !isLoggedIn || !user ? (
            <div className="h-[290px] rounded-[36px] bg-white/40 animate-pulse" />
          ) : (
            <>
              <ProfileCard
                name={displayName}
                memberSince={user.created_at ?? profile?.created_at ?? null}
                age={getAge(birthDate)}
                skinLabel={formatSkinTypes(profile?.skin_type)}
                avatarUrl={profile?.avatar_url ?? null}
                isUploadingAvatar={isUploadingAvatar}
                onEditAction={() => setIsEditOpen(true)}
                onAvatarSelectAction={handleAvatarSelect}
              />

              <ProfileStatsCarousel stats={stats} isLoading={isLoadingStats} />

              <TopProducts
                products={stats?.topProducts ?? []}
                isLoading={isLoadingStats}
              />

              <ProfileHistory
                finishedCount={stats?.finished.total ?? null}
              />

              <ProfileMenu
                notificationsDetail={NOTIFICATION_STATUS_LABEL[push.status]}
                isNotificationsOpen={isNotificationsOpen}
                onToggleNotificationsAction={() =>
                  setIsNotificationsOpen(open => !open)
                }
                onEditProfileAction={() => setIsEditOpen(true)}
                notificationsContent={
                  <NotificationSettings
                    embedded
                    status={push.status}
                    isBusy={push.isBusy}
                    preferences={preferences}
                    onEnableAction={handleEnableNotifications}
                    onDisableAction={handleDisableNotifications}
                    onChangeAction={handleChangePreferences}
                  />
                }
              />

              <button
                type="button"
                onClick={handleLogout}
                className={cn(buttonVariants({ variant: 'glass' }), 'h-[52px] gap-2 text-[15px]')}
              >
                <LogOut className="w-4 h-4" />
                Sair
              </button>

              <nav
                aria-label="Informações legais"
                className="flex items-center justify-center gap-2 text-xs text-[#3a6b4d]/60"
              >
                <Link href={PRIVACY_PATH} className="py-2 hover:text-[#3a6b4d]">
                  Política de privacidade
                </Link>
                <span aria-hidden="true">·</span>
                <Link href={TERMS_PATH} className="py-2 hover:text-[#3a6b4d]">
                  Termos de uso
                </Link>
              </nav>
              <p className="-mt-3 text-center text-[11px] text-[#3a6b4d]/50">
                {getCopyrightText(SITE_NAME)}
              </p>
            </>
          )}
        </div>
      </div>

      {user && (
        <EditProfileModal
          open={isEditOpen}
          initialData={initialFormData}
          avatarUrl={profile?.avatar_url ?? null}
          isSaving={isSaving}
          onCloseAction={() => setIsEditOpen(false)}
          onSubmitAction={handleSaveProfile}
          isDeletingAccount={isDeletingAccount}
          onDeleteAccountAction={handleDeleteAccount}
        />
      )}
    </div>
  )
}
