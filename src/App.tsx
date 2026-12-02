import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AppContext, type AppApi, type ConfirmRequest } from './app/context'
import { readSection, sectionTitle, sectionPath, type Section } from './app/router'
import {
  loadActiveWorkspace,
  loadData,
  saveActiveWorkspace,
  saveData,
} from './platform/storage'
import {
  applyAccent,
  applyLang,
  applyTheme,
  getDefaultUnit,
  getReducedMotion,
  getStoredAccent,
  getStoredLang,
  getStoredTheme,
  saveAccent,
  saveDefaultUnit,
  saveLang,
  saveReducedMotion,
  saveTheme,
  type AccentColor,
  type ThemeMode,
} from './platform/preferences'
import { notificationsFor } from './core/derive'
import { testProviderKey, type ApiTestResult } from './core/apiConnection'
import { getProvider } from './core/providers'
import type {
  Account,
  ApiConnection,
  AppData,
  Profile,
  QuotaUnit,
  Tool,
  UsageEvent,
  Workspace,
} from './core/types'
import { getDict, type Lang } from './i18n/translations'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import Toasts, { type ToastItem } from './components/Toasts'
import ConfirmDialog from './components/ConfirmDialog'
import ToolDialog from './dialogs/ToolDialog'
import AccountDialog from './dialogs/AccountDialog'
import UsageDialog from './dialogs/UsageDialog'
import WorkspaceDialog from './dialogs/WorkspaceDialog'
import Dashboard from './pages/Dashboard'
import ToolsPage from './pages/ToolsPage'
import AccountsPage from './pages/AccountsPage'
import WorkspacesPage from './pages/WorkspacesPage'
import UsagePage from './pages/UsagePage'
import ActivityPage from './pages/ActivityPage'
import BackupPage from './pages/BackupPage'
import SettingsPage from './pages/SettingsPage'

type DialogState =
  | { kind: 'tool'; tool?: Tool }
  | { kind: 'account'; account?: Account }
  | { kind: 'usage'; event?: UsageEvent }
  | { kind: 'workspace'; workspace?: Workspace }

function upsertApiConnection(data: AppData, next: ApiConnection): AppData {
  const exists = data.apiConnections.some(
    (connection) => connection.providerId === next.providerId,
  )
  return {
    ...data,
    apiConnections: exists
      ? data.apiConnections.map((connection) =>
          connection.providerId === next.providerId ? next : connection,
        )
      : [...data.apiConnections, next],
  }
}

export default function App() {
  const [data, setData] = useState<AppData>(() => loadData())
  const [lang, setLanguageState] = useState<Lang>(() => getStoredLang())
  const [theme, setThemeState] = useState<ThemeMode>(() => getStoredTheme())
  const [accentColor, setAccentColorState] = useState<AccentColor>(() => getStoredAccent())
  const [defaultUnit, setDefaultUnitState] = useState<QuotaUnit>(() => getDefaultUnit())
  const [reducedMotion, setReducedMotionState] = useState<boolean>(() => getReducedMotion())
  const [section, setSection] = useState<Section>(() => readSection())
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [dialog, setDialog] = useState<DialogState | null>(null)
  const [confirmState, setConfirmState] = useState<ConfirmRequest | null>(null)
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const toastCounter = useRef(0)

  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string>(() => {
    const stored = loadActiveWorkspace()
    if (stored && data.workspaces.some((workspace) => workspace.id === stored)) return stored
    return data.workspaces.find((workspace) => workspace.isDefault)?.id ?? data.workspaces[0].id
  })

  const t = getDict(lang)
  const workspace = (data.workspaces.find((item) => item.id === activeWorkspaceId) ??
    data.workspaces.find((item) => item.isDefault) ??
    data.workspaces[0]) as Workspace

  const notifications = useMemo(
    () => notificationsFor(data, workspace.id, t, lang),
    [data, workspace.id, t, lang],
  )
  const unreadNotifications = useMemo(
    () =>
      notifications.filter(
        (notification) => !data.dismissedNotifications.includes(notification.id),
      ),
    [notifications, data.dismissedNotifications],
  )

  const notify = useCallback((message: string) => {
    const id = ++toastCounter.current
    setToasts((items) => [...items, { id, message }])
    window.setTimeout(() => {
      setToasts((items) => items.filter((item) => item.id !== id))
    }, 2800)
  }, [])

  useEffect(() => {
    saveData(data)
  }, [data])

  useEffect(() => {
    applyTheme(theme)
    saveTheme(theme)
    if (theme !== 'system' || typeof window.matchMedia !== 'function') return
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => applyTheme('system')
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [theme])

  useEffect(() => {
    const root = document.documentElement
    if (reducedMotion) {
      root.style.setProperty('animation-duration', '0.01ms', 'important')
      root.style.setProperty('transition-duration', '0.01ms', 'important')
    } else {
      root.style.removeProperty('animation-duration')
      root.style.removeProperty('transition-duration')
    }
  }, [reducedMotion])

  function setTheme(next: ThemeMode) {
    setThemeState(next)
  }

  function setAccentColor(next: AccentColor) {
    setAccentColorState(next)
    saveAccent(next)
    applyAccent(next, theme)
  }

  function setReducedMotion(next: boolean) {
    setReducedMotionState(next)
    saveReducedMotion(next)
  }

  useEffect(() => {
    applyLang(lang)
    saveLang(lang)
  }, [lang])

  useEffect(() => {
    saveDefaultUnit(defaultUnit)
  }, [defaultUnit])

  useEffect(() => {
    saveActiveWorkspace(activeWorkspaceId)
  }, [activeWorkspaceId])

  useEffect(() => {
    if (!data.workspaces.some((item) => item.id === activeWorkspaceId)) {
      const fallback =
        data.workspaces.find((item) => item.isDefault)?.id ?? data.workspaces[0]?.id
      if (fallback) setActiveWorkspaceId(fallback)
    }
  }, [data.workspaces, activeWorkspaceId])

  useEffect(() => {
    const onPopState = () => setSection(readSection())
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    document.title = `${sectionTitle(section, t)} · ${t.appTitle}`
  }, [section, t])

  useEffect(() => {
    if (!mobileNavOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileNavOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [mobileNavOpen])

  const navigate = useCallback((next: Section) => {
    const path = sectionPath(next)
    if (window.location.pathname !== path) window.history.pushState(null, '', path)
    setSection(next)
    setMobileNavOpen(false)
    window.scrollTo(0, 0)
  }, [])

  const setActiveWorkspace = useCallback((id: string) => {
    setActiveWorkspaceId(id)
  }, [])

  const setLanguage = useCallback((next: Lang) => {
    setLanguageState(next)
  }, [])

  const setDefaultUnit = useCallback((unit: QuotaUnit) => {
    setDefaultUnitState(unit)
  }, [])

  const updateProfile = useCallback((profile: Profile) => {
    setData((previous) => ({ ...previous, profile }))
  }, [])

  const markNotificationsRead = useCallback((ids: string[]) => {
    if (ids.length === 0) return
    setData((previous) => {
      const merged = new Set(previous.dismissedNotifications)
      ids.forEach((id) => merged.add(id))
      return { ...previous, dismissedNotifications: [...merged] }
    })
  }, [])

  const askConfirm = useCallback((request: ConfirmRequest) => {
    setConfirmState(request)
  }, [])

  const openTool = useCallback((tool?: Tool) => setDialog({ kind: 'tool', tool }), [])
  const openAccount = useCallback((account?: Account) => setDialog({ kind: 'account', account }), [])
  const openUsage = useCallback((event?: UsageEvent) => setDialog({ kind: 'usage', event }), [])
  const openWorkspace = useCallback(
    (workspaceItem?: Workspace) => setDialog({ kind: 'workspace', workspace: workspaceItem }),
    [],
  )
  const closeDialog = useCallback(() => setDialog(null), [])

  const deleteTool = useCallback((id: string) => {
    setData((previous) => ({
      ...previous,
      tools: previous.tools.filter((tool) => tool.id !== id),
      accounts: previous.accounts.map((account) =>
        account.toolId === id ? { ...account, toolId: undefined } : account,
      ),
      events: previous.events.filter((event) => event.toolId !== id),
    }))
  }, [])

  const toggleToolConnected = useCallback((id: string) => {
    const now = new Date().toISOString()
    setData((previous) => ({
      ...previous,
      tools: previous.tools.map((tool) =>
        tool.id === id ? { ...tool, connected: !tool.connected, updatedAt: now } : tool,
      ),
    }))
  }, [])

  const deleteAccount = useCallback((id: string) => {
    setData((previous) => ({
      ...previous,
      accounts: previous.accounts.filter((account) => account.id !== id),
      events: previous.events.map((event) =>
        event.accountId === id ? { ...event, accountId: undefined } : event,
      ),
    }))
  }, [])

  const deleteUsage = useCallback((id: string) => {
    setData((previous) => ({
      ...previous,
      events: previous.events.filter((event) => event.id !== id),
    }))
  }, [])

  const deleteWorkspace = useCallback((id: string) => {
    setData((previous) => {
      const target = previous.workspaces.find((item) => item.id === id)
      if (!target || target.isDefault || previous.workspaces.length <= 1) return previous
      if (
        previous.tools.some((tool) => tool.workspaceId === id) ||
        previous.accounts.some((account) => account.workspaceId === id)
      ) {
        return previous
      }
      return { ...previous, workspaces: previous.workspaces.filter((item) => item.id !== id) }
    })
  }, [])

  const replaceData = useCallback((next: AppData) => {
    setData(next)
    setDialog(null)
    const fallback = next.workspaces.find((item) => item.isDefault)?.id ?? next.workspaces[0]?.id
    if (fallback) {
      setActiveWorkspaceId(fallback)
      saveActiveWorkspace(fallback)
    }
  }, [])

  const testApiConnection = useCallback(
    async (providerId: string, key: string): Promise<ApiTestResult> => {
      const trimmed = key.trim()
      if (!trimmed) {
        return { status: 'error', error: 'missing', checkedAt: new Date().toISOString() }
      }

      setData((previous) =>
        upsertApiConnection(previous, {
          providerId,
          key: trimmed,
          status: 'untested',
        }),
      )

      const result = await testProviderKey(getProvider(providerId), trimmed)
      setData((previous) =>
        upsertApiConnection(previous, {
          providerId,
          key: trimmed,
          status: result.status,
          lastCheckedAt: result.checkedAt,
          lastError: result.error,
        }),
      )
      return result
    },
    [],
  )

  const removeApiConnection = useCallback((providerId: string) => {
    setData((previous) => ({
      ...previous,
      apiConnections: previous.apiConnections.filter(
        (connection) => connection.providerId !== providerId,
      ),
    }))
  }, [])

  function saveTool(tool: Tool) {
    setData((previous) => {
      const exists = previous.tools.some((item) => item.id === tool.id)
      return {
        ...previous,
        tools: exists
          ? previous.tools.map((item) => (item.id === tool.id ? tool : item))
          : [...previous.tools, tool],
      }
    })
    setDialog(null)
    notify(t.saved)
  }

  function saveAccount(account: Account) {
    setData((previous) => {
      const exists = previous.accounts.some((item) => item.id === account.id)
      return {
        ...previous,
        accounts: exists
          ? previous.accounts.map((item) => (item.id === account.id ? account : item))
          : [...previous.accounts, account],
      }
    })
    setDialog(null)
    notify(t.saved)
  }

  function saveUsage(event: UsageEvent) {
    setData((previous) => {
      const exists = previous.events.some((item) => item.id === event.id)
      return {
        ...previous,
        events: exists
          ? previous.events.map((item) => (item.id === event.id ? event : item))
          : [...previous.events, event],
      }
    })
    setDialog(null)
    notify(t.saved)
  }

  function saveWorkspace(next: Workspace) {
    const exists = data.workspaces.some((item) => item.id === next.id)
    setData((previous) => ({
      ...previous,
      workspaces: exists
        ? previous.workspaces.map((item) =>
            item.id === next.id ? { ...item, name: next.name } : item,
          )
        : [...previous.workspaces, next],
    }))
    if (!exists) setActiveWorkspaceId(next.id)
    setDialog(null)
    notify(t.saved)
  }

  const api: AppApi = {
    data,
    lang,
    t,
    workspace,
    section,
    theme,
    accentColor,
    defaultUnit,
    reducedMotion,
    notifications,
    unreadNotifications,
    navigate,
    setLanguage,
    setTheme,
    setAccentColor,
    setDefaultUnit,
    setReducedMotion,
    setActiveWorkspace,
    updateProfile,
    notify,
    openTool,
    openAccount,
    openUsage,
    openWorkspace,
    confirm: askConfirm,
    deleteTool,
    toggleToolConnected,
    deleteAccount,
    deleteUsage,
    deleteWorkspace,
    replaceData,
    testApiConnection,
    removeApiConnection,
    markNotificationsRead,
  }

  return (
    <AppContext.Provider value={api}>
      <a className="skip-link" href="#main-content">
        {t.skipToContent}
      </a>

      <div className="app">
        <Sidebar mobileOpen={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />
        {mobileNavOpen ? (
          <div className="nav-scrim" aria-hidden="true" onClick={() => setMobileNavOpen(false)} />
        ) : null}

        <div className="main">
          <Topbar onOpenMenu={() => setMobileNavOpen(true)} />
          <main className="page" id="main-content">
            {section === 'dashboard' ? <Dashboard /> : null}
            {section === 'tools' ? <ToolsPage /> : null}
            {section === 'accounts' ? <AccountsPage /> : null}
            {section === 'workspaces' ? <WorkspacesPage /> : null}
            {section === 'usage' ? <UsagePage /> : null}
            {section === 'activity' ? <ActivityPage /> : null}
            {section === 'backup' ? <BackupPage /> : null}
            {section === 'settings' ? <SettingsPage /> : null}
          </main>
        </div>
      </div>

      {dialog?.kind === 'tool' ? (
        <ToolDialog tool={dialog.tool} onClose={closeDialog} onSave={saveTool} />
      ) : null}
      {dialog?.kind === 'account' ? (
        <AccountDialog account={dialog.account} onClose={closeDialog} onSave={saveAccount} />
      ) : null}
      {dialog?.kind === 'usage' ? (
        <UsageDialog event={dialog.event} onClose={closeDialog} onSave={saveUsage} />
      ) : null}
      {dialog?.kind === 'workspace' ? (
        <WorkspaceDialog
          workspace={dialog.workspace}
          onClose={closeDialog}
          onSave={saveWorkspace}
        />
      ) : null}

      {confirmState ? (
        <ConfirmDialog
          {...confirmState}
          onCancel={() => setConfirmState(null)}
          onConfirm={() => {
            const action = confirmState.onConfirm
            setConfirmState(null)
            action()
          }}
        />
      ) : null}

      <Toasts items={toasts} />
    </AppContext.Provider>
  )
}
