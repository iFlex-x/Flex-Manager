import type { Account, AppData, Tool, UsageEvent, Workspace } from '../core/types'

const DAY = 86_400_000

function iso(offsetDays: number, hourShift = 0): string {
  return new Date(Date.now() + offsetDays * DAY + hourShift * 3_600_000).toISOString()
}

/**
 * داده‌ی نمونه‌ی اولیه. فقط یک‌بار (وقتی localStorage خالی است) ساخته می‌شود
 * و بعد از آن هر تغییر کاربر در همان مرورگر ذخیره می‌گردد.
 */
export function seedData(): AppData {
  const createdAt = iso(-30)
  const workspace: Workspace = {
    id: 'ws-main',
    name: 'Main Workspace',
    isDefault: true,
    createdAt,
  }

  const tools: Tool[] = [
    {
      id: 'tool-lmarena',
      workspaceId: 'ws-main',
      name: 'Lm Arena',
      providerId: 'custom',
      category: 'assistant',
      connected: true,
      url: 'https://lmarena.ai',
      color: '#38bdf8',
      createdAt: iso(0, -3),
      updatedAt: iso(0, -3),
    },
    {
      id: 'tool-pycharm',
      workspaceId: 'ws-main',
      name: 'pycharm',
      providerId: 'custom',
      category: 'developer',
      connected: true,
      url: 'https://www.jetbrains.com/pycharm/',
      color: '#fb7185',
      createdAt: iso(0, -5),
      updatedAt: iso(0, -5),
    },
    {
      id: 'tool-claude',
      workspaceId: 'ws-main',
      name: 'Claude',
      providerId: 'claude',
      category: 'idle',
      connected: false,
      url: 'https://claude.ai',
      createdAt: iso(-2),
      updatedAt: iso(-2),
    },
  ]

  const accounts: Account[] = [
    {
      id: 'acc-deepseek',
      workspaceId: 'ws-main',
      providerId: 'deepseek',
      label: 'DeepSeek',
      plan: 'API — pay as you go',
      unit: 'usd',
      limitKind: 'balance',
      quotaTotal: 20,
      quotaUsed: 16.4,
      lastCheckedAt: iso(0, -1),
      createdAt,
      updatedAt: iso(0, -1),
    },
  ]

  const events: UsageEvent[] = [
    {
      id: 'evt-lmarena-1',
      workspaceId: 'ws-main',
      toolId: 'tool-lmarena',
      accountId: 'acc-deepseek',
      amount: 0,
      durationSec: 0,
      at: iso(0, -3),
      note: '',
    },
    {
      id: 'evt-pycharm-1',
      workspaceId: 'ws-main',
      toolId: 'tool-pycharm',
      amount: 0,
      durationSec: 0,
      at: iso(0, -3),
      note: '',
    },
  ]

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
