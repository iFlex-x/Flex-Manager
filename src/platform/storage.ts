import type {
  Account,
  ApiConnection,
  ApiErrorKind,
  ApiStatus,
  AppData,
  Tool,
  UsageEvent,
  Workspace,
} from '../core/types'
import { seedData } from '../data/seed'

const KEY = 'flex-manager:data:v2'
const LEGACY_KEY = 'flex-manager:data:v1'

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}

function str(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

function num(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

function bool(value: unknown, fallback = false): boolean {
  return typeof value === 'boolean' ? value : fallback
}

function migrateV1(raw: Record<string, unknown>): AppData | null {
  const rawAccounts = Array.isArray(raw.accounts) ? raw.accounts : null
  const rawEvents = Array.isArray(raw.events) ? raw.events : null
  if (!rawAccounts || !rawEvents) return null

  const now = new Date().toISOString()
  const workspace: Workspace = {
    id: 'ws-main',
    name: 'Main Workspace',
    isDefault: true,
    createdAt: now,
  }

  const toolByAccount = new Map<string, string>()
  const tools: Tool[] = []
  const accounts: Account[] = []

  rawAccounts.filter(isRecord).forEach((item, index) => {
    const accountId = str(item.id) || `acc-${index}`
    const toolId = `tool-${accountId}`
    toolByAccount.set(accountId, toolId)
    const createdAt = str(item.createdAt, now)
    tools.push({
      id: toolId,
      workspaceId: workspace.id,
      name: str(item.label) || str(item.providerId) || `Tool ${index + 1}`,
      providerId: str(item.providerId, 'custom'),
      category: 'assistant',
      connected: str(item.plan) !== 'Free',
      color: str(item.providerColor) || undefined,
      createdAt,
      updatedAt: str(item.updatedAt, createdAt),
    })
    accounts.push({
      id: accountId,
      workspaceId: workspace.id,
      toolId,
      providerId: str(item.providerId, 'custom'),
      label: str(item.label) || `Account ${index + 1}`,
      plan: str(item.plan),
      unit: (str(item.unit, 'tokens') as Account['unit']),
      limitKind: (str(item.limitKind, 'monthly') as Account['limitKind']),
      quotaTotal: num(item.quotaTotal),
      quotaUsed: num(item.quotaUsed),
      resetAt: str(item.resetAt) || undefined,
      lastCheckedAt: str(item.lastCheckedAt) || undefined,
      note: str(item.note) || undefined,
      createdAt,
      updatedAt: str(item.updatedAt, createdAt),
    })
  })

  const events: UsageEvent[] = rawEvents.filter(isRecord).map((item, index) => {
    const accountId = str(item.accountId)
    return {
      id: str(item.id) || `evt-${index}`,
      workspaceId: workspace.id,
      toolId: toolByAccount.get(accountId),
      accountId: accountId || undefined,
      amount: num(item.amount),
      durationSec: num(item.durationSec),
      at: str(item.at, now),
      note: str(item.note) || undefined,
    }
  })

  return {
    version: 2,
    profile: { name: 'Ario Johari', role: 'Admin' },
    workspaces: [workspace],
    tools,
    accounts,
    events,
    dismissedNotifications: [],
    apiConnections: [],
  }
}

const API_STATUSES: ApiStatus[] = ['untested', 'connected', 'invalid', 'error']
const API_ERRORS: ApiErrorKind[] = [
  'missing',
  'invalid',
  'rateLimit',
  'http',
  'network',
  'timeout',
  'unknown',
]

function normalizeApiConnections(input: unknown): ApiConnection[] {
  if (!Array.isArray(input)) return []
  const seen = new Set<string>()
  const connections: ApiConnection[] = []

  input.filter(isRecord).forEach((item) => {
    const providerId = str(item.providerId)
    const key = str(item.key).trim()
    if (!providerId || !key || seen.has(providerId)) return
    seen.add(providerId)

    const rawStatus = str(item.status)
    const status: ApiStatus = API_STATUSES.includes(rawStatus as ApiStatus)
      ? (rawStatus as ApiStatus)
      : 'untested'
    const rawError = str(item.lastError)
    const lastError = API_ERRORS.includes(rawError as ApiErrorKind)
      ? (rawError as ApiErrorKind)
      : undefined

    connections.push({
      providerId,
      key,
      status,
      lastCheckedAt: str(item.lastCheckedAt) || undefined,
      lastError: status === 'connected' ? undefined : lastError,
    })
  })

  return connections
}

export function normalizeAppData(input: unknown): AppData | null {
  if (!isRecord(input)) return null

  if (input.version === 1) return migrateV1(input)
  if (input.version !== 2) return null

  const rawWorkspaces = Array.isArray(input.workspaces) ? input.workspaces : null
  const rawTools = Array.isArray(input.tools) ? input.tools : null
  const rawAccounts = Array.isArray(input.accounts) ? input.accounts : null
  const rawEvents = Array.isArray(input.events) ? input.events : null
  if (!rawWorkspaces || !rawTools || !rawAccounts || !rawEvents) return null

  const workspaces: Workspace[] = rawWorkspaces.filter(isRecord).map((item, index) => ({
    id: str(item.id) || `ws-${index}`,
    name: str(item.name) || `Workspace ${index + 1}`,
    isDefault: bool(item.isDefault),
    createdAt: str(item.createdAt, new Date().toISOString()),
  }))
  if (workspaces.length === 0) {
    workspaces.push({
      id: 'ws-main',
      name: 'Main Workspace',
      isDefault: true,
      createdAt: new Date().toISOString(),
    })
  }
  if (!workspaces.some((w) => w.isDefault)) workspaces[0].isDefault = true
  const fallbackWorkspace = workspaces.find((w) => w.isDefault)?.id ?? workspaces[0].id

  const tools: Tool[] = rawTools.filter(isRecord).map((item, index) => ({
    id: str(item.id) || `tool-${index}`,
    workspaceId: str(item.workspaceId) || fallbackWorkspace,
    name: str(item.name) || `Tool ${index + 1}`,
    providerId: str(item.providerId, 'custom'),
    category: (['assistant', 'developer', 'idle'].includes(str(item.category))
      ? str(item.category)
      : 'assistant') as Tool['category'],
    connected: bool(item.connected, true),
    url: str(item.url) || undefined,
    color: str(item.color) || undefined,
    createdAt: str(item.createdAt, new Date().toISOString()),
    updatedAt: str(item.updatedAt, new Date().toISOString()),
  }))

  const accounts: Account[] = rawAccounts.filter(isRecord).map((item, index) => ({
    id: str(item.id) || `acc-${index}`,
    workspaceId: str(item.workspaceId) || fallbackWorkspace,
    toolId: str(item.toolId) || undefined,
    providerId: str(item.providerId, 'custom'),
    label: str(item.label) || `Account ${index + 1}`,
    plan: str(item.plan),
    unit: (['tokens', 'messages', 'requests', 'credits', 'usd', 'days'].includes(str(item.unit))
      ? str(item.unit)
      : 'tokens') as Account['unit'],
    limitKind: (['daily', 'weekly', 'monthly', 'rolling', 'total', 'balance'].includes(str(item.limitKind))
      ? str(item.limitKind)
      : 'monthly') as Account['limitKind'],
    quotaTotal: num(item.quotaTotal),
    quotaUsed: num(item.quotaUsed),
    resetAt: str(item.resetAt) || undefined,
    lastCheckedAt: str(item.lastCheckedAt) || undefined,
    note: str(item.note) || undefined,
    createdAt: str(item.createdAt, new Date().toISOString()),
    updatedAt: str(item.updatedAt, new Date().toISOString()),
  }))

  const events: UsageEvent[] = rawEvents.filter(isRecord).map((item, index) => ({
    id: str(item.id) || `evt-${index}`,
    workspaceId: str(item.workspaceId) || fallbackWorkspace,
    toolId: str(item.toolId) || undefined,
    accountId: str(item.accountId) || undefined,
    amount: num(item.amount, 1),
    durationSec: num(item.durationSec),
    at: str(item.at, new Date().toISOString()),
    note: str(item.note) || undefined,
  }))

  const dismissedNotifications = Array.isArray(input.dismissedNotifications)
    ? input.dismissedNotifications.filter((id): id is string => typeof id === 'string')
    : []

  const apiConnections = normalizeApiConnections(input.apiConnections)

  const rawProfile = isRecord(input.profile) ? input.profile : {}
  const profile = {
    name: str(rawProfile.name) || 'Ario Johari',
    role: str(rawProfile.role) || 'Admin',
  }

  return {
    version: 2,
    profile,
    workspaces,
    tools,
    accounts,
    events,
    dismissedNotifications,
    apiConnections,
  }
}

function readKey(key: string): unknown | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function loadData(): AppData {
  try {
    const current = readKey(KEY)
    if (current) {
      const normalized = normalizeAppData(current)
      if (normalized) return normalized
    }
    const legacy = readKey(LEGACY_KEY)
    if (legacy) {
      const migrated = normalizeAppData(legacy)
      if (migrated) return migrated
    }
  } catch {
    // ignore — fall through to seed
  }
  return seedData()
}

export function saveData(data: AppData): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(data))
  } catch {
    // private mode / quota — silent
  }
}

export function clearData(): void {
  try {
    localStorage.removeItem(KEY)
    localStorage.removeItem(LEGACY_KEY)
  } catch {
    // ignore
  }
}

export interface ExportOptions {
  /** کلیدهای API به‌صورت پیش‌فرض در فایل پشتیبان قرار نمی‌گیرند */
  includeApiKeys?: boolean
}

export function exportData(data: AppData, options: ExportOptions = {}): string {
  const snapshot = options.includeApiKeys
    ? data
    : {
        ...data,
        apiConnections: data.apiConnections.map((connection) => ({ ...connection, key: '' })),
      }
  return JSON.stringify(snapshot, null, 2)
}

export function parseImport(text: string): { data?: AppData; error?: 'invalid' | 'schema' } {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    return { error: 'invalid' }
  }
  const normalized = normalizeAppData(parsed)
  if (!normalized) return { error: 'schema' }
  return { data: normalized }
}

export function storageSize(): number {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? new Blob([raw]).size : 0
  } catch {
    return 0
  }
}

const ACTIVE_WORKSPACE_KEY = 'flex-manager:active-workspace'

export function loadActiveWorkspace(): string | null {
  try {
    return localStorage.getItem(ACTIVE_WORKSPACE_KEY)
  } catch {
    return null
  }
}

export function saveActiveWorkspace(workspaceId: string): void {
  try {
    localStorage.setItem(ACTIVE_WORKSPACE_KEY, workspaceId)
  } catch {
    // ignore
  }
}
