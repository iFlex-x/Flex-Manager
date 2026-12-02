import { createContext, useContext } from 'react'
import type {
  Account,
  AppData,
  AppNotification,
  Profile,
  QuotaUnit,
  Tool,
  UsageEvent,
  Workspace,
} from '../core/types'
import type { ApiTestResult } from '../core/apiConnection'
import type { Dict, Lang } from '../i18n/translations'
import type { AccentColor, ThemeMode } from '../platform/preferences'
import type { Section } from './router'

export interface ConfirmRequest {
  title: string
  body: string
  confirmLabel: string
  cancelLabel: string
  danger?: boolean
  onConfirm: () => void
}

export interface AppApi {
  data: AppData
  lang: Lang
  t: Dict
  workspace: Workspace
  section: Section
  theme: ThemeMode
  accentColor: AccentColor
  defaultUnit: QuotaUnit
  reducedMotion: boolean
  notifications: AppNotification[]
  unreadNotifications: AppNotification[]

  navigate: (section: Section) => void
  setLanguage: (lang: Lang) => void
  setTheme: (theme: ThemeMode) => void
  setAccentColor: (accent: AccentColor) => void
  setDefaultUnit: (unit: QuotaUnit) => void
  setReducedMotion: (reducedMotion: boolean) => void
  setActiveWorkspace: (workspaceId: string) => void
  updateProfile: (profile: Profile) => void
  notify: (message: string) => void

  openTool: (tool?: Tool) => void
  openAccount: (account?: Account) => void
  openUsage: (event?: UsageEvent) => void
  openWorkspace: (workspace?: Workspace) => void
  confirm: (request: ConfirmRequest) => void

  deleteTool: (id: string) => void
  toggleToolConnected: (id: string) => void
  deleteAccount: (id: string) => void
  deleteUsage: (id: string) => void
  deleteWorkspace: (id: string) => void
  replaceData: (data: AppData) => void

  testApiConnection: (providerId: string, key: string) => Promise<ApiTestResult>
  removeApiConnection: (providerId: string) => void

  markNotificationsRead: (ids: string[]) => void
}

export const AppContext = createContext<AppApi | null>(null)

export function useApp(): AppApi {
  const value = useContext(AppContext)
  if (!value) throw new Error('useApp must be used inside <AppContext.Provider>')
  return value
}
