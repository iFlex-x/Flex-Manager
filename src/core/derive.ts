import { getProvider } from './providers'
import { metricsFor } from './quota'
import { formatNumber, formatPercent } from './format'
import { DICTS, fmt, type Dict, type Lang } from '../i18n/translations'
import type {
  Account,
  ActivityItem,
  AppData,
  AppNotification,
  ProviderDef,
  Tool,
  ToolCategory,
  UsageEvent,
  Workspace,
} from './types'

const DAY = 86_400_000

export function providerLabel(providerId: string, t: Dict): string {
  const provider = getProvider(providerId)
  return provider.id === 'custom' ? t.otherProvider : provider.name
}

export function workspaceOf(data: AppData, activeId: string): Workspace | undefined {
  return (
    data.workspaces.find((w) => w.id === activeId) ??
    data.workspaces.find((w) => w.isDefault) ??
    data.workspaces[0]
  )
}

export function toolsIn(data: AppData, workspaceId: string): Tool[] {
  return data.tools.filter((t) => t.workspaceId === workspaceId)
}

export function accountsIn(data: AppData, workspaceId: string): Account[] {
  return data.accounts.filter((a) => a.workspaceId === workspaceId)
}

export function eventsIn(data: AppData, workspaceId: string): UsageEvent[] {
  return data.events.filter((e) => e.workspaceId === workspaceId)
}

const TOOL_PALETTE = ['#38bdf8', '#fb7185', '#a78bfa', '#fbbf24', '#34d399', '#f472b6', '#60a5fa']

/** رنگ نشان ابزار: رنگ دستی ← رنگ provider ← رنگ ثابت بر اساس نام */
export function toolColor(tool: Tool): string {
  if (tool.color) return tool.color
  const provider = getProvider(tool.providerId)
  if (provider.id !== 'custom') return provider.color
  let hash = 0
  for (let i = 0; i < tool.name.length; i++) hash = (hash * 31 + tool.name.charCodeAt(i)) >>> 0
  return TOOL_PALETTE[hash % TOOL_PALETTE.length]
}

export interface ToolRow {
  tool: Tool
  provider: ProviderDef
  color: string
  sessionsAll: number
  sessions30: number
  sessions7: number
  seconds30: number
  lastSessionAt?: string
}

export function sessionCount(events: UsageEvent[], toolId: string, sinceMs: number): number {
  return events.filter((e) => e.toolId === toolId && new Date(e.at).getTime() >= sinceMs).length
}

export function durationFor(events: UsageEvent[], toolId?: string, sinceMs?: number): number {
  return events
    .filter((e) => (toolId ? e.toolId === toolId : true))
    .filter((e) => (sinceMs ? new Date(e.at).getTime() >= sinceMs : true))
    .reduce((sum, e) => sum + Math.max(0, e.durationSec), 0)
}

export function toolRows(data: AppData, workspaceId: string, now = Date.now()): ToolRow[] {
  const events = eventsIn(data, workspaceId)
  return toolsIn(data, workspaceId)
    .map((tool) => {
      const toolEvents = events.filter((e) => e.toolId === tool.id)
      const last = toolEvents
        .map((e) => e.at)
        .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0]
      return {
        tool,
        provider: getProvider(tool.providerId),
        color: toolColor(tool),
        sessionsAll: toolEvents.length,
        sessions30: sessionCount(events, tool.id, now - 30 * DAY),
        sessions7: sessionCount(events, tool.id, now - 7 * DAY),
        seconds30: durationFor(events, tool.id, now - 30 * DAY),
        lastSessionAt: last,
      }
    })
    .sort(
      (a, b) =>
        b.seconds30 - a.seconds30 ||
        b.sessionsAll - a.sessionsAll ||
        a.tool.name.localeCompare(b.tool.name),
    )
}

export interface UsagePoint {
  date: Date
  seconds: number
  sessions: number
}

/** سری زمانی ۱۴/۳۰/۹۰ روزه بر اساس مدت سشن‌ها */
export function usageSeries(
  data: AppData,
  workspaceId: string,
  days: number,
  now = Date.now(),
): UsagePoint[] {
  const events = eventsIn(data, workspaceId)
  const today = new Date(now)
  today.setHours(0, 0, 0, 0)
  const points: UsagePoint[] = []
  for (let i = days - 1; i >= 0; i--) {
    const start = today.getTime() - i * DAY
    const end = start + DAY
    const inDay = events.filter((e) => {
      const time = new Date(e.at).getTime()
      return time >= start && time < end
    })
    points.push({
      date: new Date(start),
      seconds: inDay.reduce((sum, e) => sum + Math.max(0, e.durationSec), 0),
      sessions: inDay.length,
    })
  }
  return points
}

export function categoryCounts(tools: Tool[]): Record<ToolCategory, number> {
  const counts: Record<ToolCategory, number> = { assistant: 0, developer: 0, idle: 0 }
  tools.forEach((tool) => {
    counts[tool.category] += 1
  })
  return counts
}

export function activityFeed(
  data: AppData,
  workspaceId: string,
  t: Dict,
  limit?: number,
): ActivityItem[] {
  const toolName = (toolId?: string) => data.tools.find((tool) => tool.id === toolId)?.name ?? ''
  const items: ActivityItem[] = []

  eventsIn(data, workspaceId).forEach((event) => {
    items.push({
      id: `evt-${event.id}`,
      kind: 'usage',
      title: t.sessionStarted,
      detail: toolName(event.toolId),
      at: event.at,
    })
  })
  toolsIn(data, workspaceId).forEach((tool) => {
    items.push({
      id: `tool-${tool.id}`,
      kind: 'tool',
      title: t.toolCreated,
      detail: tool.name,
      at: tool.createdAt,
    })
  })
  accountsIn(data, workspaceId).forEach((account) => {
    items.push({
      id: `acc-${account.id}`,
      kind: 'account',
      title: t.accountAdded,
      detail: account.label,
      at: account.createdAt,
    })
  })
  data.workspaces
    .filter((workspace) => workspace.id === workspaceId)
    .forEach((workspace) => {
      items.push({
        id: `ws-${workspace.id}`,
        kind: 'workspace',
        title: t.workspaceCreated,
        detail: workspace.name,
        at: workspace.createdAt,
      })
    })

  items.sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
  return typeof limit === 'number' ? items.slice(0, limit) : items
}

const SEVERITY_ORDER: Record<AppNotification['severity'], number> = {
  danger: 0,
  warning: 1,
  success: 2,
  info: 3,
}

export function notificationsFor(
  data: AppData,
  workspaceId: string,
  t: Dict,
  lang: Lang,
): AppNotification[] {
  const list: AppNotification[] = []
  const now = Date.now()

  toolsIn(data, workspaceId).forEach((tool) => {
    if (tool.connected) {
      list.push({
        id: `tool-connected-${tool.id}`,
        severity: 'success',
        title: t.notifToolConnectedTitle,
        description: fmt(t.notifToolConnectedDesc, { name: tool.name }),
        at: tool.updatedAt,
      })
    } else {
      list.push({
        id: `tool-disconnected-${tool.id}`,
        severity: 'warning',
        title: t.notifToolDisconnectedTitle,
        description: fmt(t.notifToolDisconnectedDesc, { name: tool.name }),
        at: tool.updatedAt,
      })
    }
  })

  accountsIn(data, workspaceId).forEach((account) => {
    const metrics = metricsFor(account, data.events, now)
    if (metrics.status === 'exhausted') {
      list.push({
        id: `quota-${account.id}`,
        severity: 'danger',
        title: t.notifExhaustedTitle,
        description: fmt(t.notifExhaustedDesc, { name: account.label }),
        at: account.updatedAt,
      })
    } else if (metrics.status === 'critical' || metrics.status === 'warning') {
      list.push({
        id: `quota-${account.id}`,
        severity: metrics.status === 'critical' ? 'danger' : 'warning',
        title: t.notifLowQuotaTitle,
        description: fmt(t.notifLowQuotaDesc, {
          name: account.label,
          percent: formatPercent(metrics.percentUsed, lang),
        }),
        at: account.updatedAt,
      })
    }

    if (account.resetAt) {
      const diff = new Date(account.resetAt).getTime() - now
      if (diff > 0 && diff < 2 * DAY) {
        list.push({
          id: `reset-${account.id}-${account.resetAt.slice(0, 10)}`,
          severity: 'info',
          title: t.notifResetTitle,
          description: fmt(t.notifResetDesc, { name: account.label }),
          at: account.updatedAt,
        })
      }
    }
  })

  return list.sort(
    (a, b) =>
      SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] ||
      new Date(b.at).getTime() - new Date(a.at).getTime(),
  )
}

/** «۳ ساعت پیش» با Intl.RelativeTimeFormat */
export function formatRelative(iso: string, lang: Lang): string {
  const locale = lang === 'fa' ? 'fa-IR' : 'en-US'
  const diffSeconds = (new Date(iso).getTime() - Date.now()) / 1000
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
  const abs = Math.abs(diffSeconds)
  if (abs < 60) return rtf.format(Math.round(diffSeconds), 'second')
  if (abs < 3600) return rtf.format(Math.round(diffSeconds / 60), 'minute')
  if (abs < 86_400) return rtf.format(Math.round(diffSeconds / 3600), 'hour')
  if (abs < 30 * 86_400) return rtf.format(Math.round(diffSeconds / 86_400), 'day')
  if (abs < 365 * 86_400) return rtf.format(Math.round(diffSeconds / (30 * 86_400)), 'month')
  return rtf.format(Math.round(diffSeconds / (365 * 86_400)), 'year')
}

export function formatDateTime(iso: string, lang: Lang): string {
  const locale = lang === 'fa' ? 'fa-IR' : 'en-US'
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(
    new Date(iso),
  )
}

export function formatDateShort(date: Date, lang: Lang): string {
  const locale = lang === 'fa' ? 'fa-IR' : 'en-US'
  return new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' }).format(date)
}

/** مدت زمان با واحدهای کوتاه و اعداد بومی */
export function formatDuration(value: number, lang: Lang): string {
  const units = DICTS[lang].timeUnits
  const total = Math.max(0, Math.round(value))
  if (total < 60) return `${formatNumber(total, lang)}${units.s}`
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  if (minutes < 60) {
    const head = `${formatNumber(minutes, lang)}${units.m}`
    return seconds > 0 ? `${head} ${formatNumber(seconds, lang)}${units.s}` : head
  }
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  const head = `${formatNumber(hours, lang)}${units.h}`
  return rest > 0 ? `${head} ${formatNumber(rest, lang)}${units.m}` : head
}

export function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

export function toCsv(rows: (string | number)[][]): string {
  return rows
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\r\n')
}

export function downloadFile(filename: string, content: string, type = 'text/plain'): void {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** ابزارهایی که در ۲۴ ساعت اخیر سشن داشته‌اند (برای «در حال اجرا») */
export function activeRunning(data: AppData, workspaceId: string, now = Date.now()): Tool[] {
  const since = now - DAY
  return toolsIn(data, workspaceId)
    .map((tool) => {
      const last = data.events
        .filter((event) => event.toolId === tool.id && new Date(event.at).getTime() >= since)
        .map((event) => new Date(event.at).getTime())
        .sort((a, b) => b - a)[0]
      return { tool, last }
    })
    .filter((row): row is { tool: Tool; last: number } => row.last !== undefined)
    .sort((a, b) => b.last - a.last)
    .map((row) => row.tool)
}

export function percentOf(value: number, total: number): number {
  if (total <= 0) return 0
  return Math.min(100, Math.max(0, (value / total) * 100))
}
