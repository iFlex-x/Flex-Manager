import { describe, expect, it } from 'vitest'
import { normalizeAppData, parseImport } from '../../src/platform/storage'

const legacy = {
  version: 1,
  accounts: [
    {
      id: 'acc-1',
      providerId: 'deepseek',
      label: 'DeepSeek',
      plan: 'Pro',
      unit: 'usd',
      limitKind: 'balance',
      quotaTotal: 20,
      quotaUsed: 16.4,
      createdAt: '2026-11-01T00:00:00.000Z',
    },
    {
      id: 'acc-2',
      providerId: 'claude',
      label: 'Claude Free',
      plan: 'Free',
      unit: 'messages',
      quotaTotal: 50,
      quotaUsed: 10,
    },
  ],
  events: [
    {
      id: 'evt-1',
      accountId: 'acc-1',
      amount: 2.5,
      durationSec: 1200,
      at: '2026-12-01T10:00:00.000Z',
    },
  ],
}

describe('normalizeAppData', () => {
  it('migrates v1 accounts and events into workspace-scoped v2 data', () => {
    const data = normalizeAppData(legacy)
    expect(data).not.toBeNull()
    expect(data?.version).toBe(2)
    expect(data?.workspaces).toHaveLength(1)
    expect(data?.workspaces[0].isDefault).toBe(true)
    expect(data?.tools).toHaveLength(2)
    expect(data?.tools[0].workspaceId).toBe(data?.workspaces[0].id)
    expect(data?.accounts[0].quotaUsed).toBe(16.4)
    expect(data?.tools[1].connected).toBe(false)
    expect(data?.events[0].toolId).toBe('tool-acc-1')
    expect(data?.events[0].durationSec).toBe(1200)
    expect(data?.dismissedNotifications).toEqual([])
  })

  it('rejects unsupported versions and missing collections', () => {
    expect(normalizeAppData({ version: 3 })).toBeNull()
    expect(normalizeAppData({ version: 2, workspaces: [] })).toBeNull()
    expect(normalizeAppData({ version: 1, accounts: [] })).toBeNull()
    expect(normalizeAppData(null)).toBeNull()
  })

  it('normalizes v2 data and repairs missing defaults', () => {
    const data = normalizeAppData({
      version: 2,
      profile: { name: '', role: '' },
      workspaces: [],
      tools: [{ name: 'Mine' }],
      accounts: [{ providerId: 'openai', quotaTotal: 'oops' }],
      events: [{ amount: 1 }],
      dismissedNotifications: ['n1', 2],
    })
    expect(data?.profile.name).toBe('Ario Johari')
    expect(data?.workspaces[0].isDefault).toBe(true)
    expect(data?.tools[0].workspaceId).toBe('ws-main')
    expect(data?.accounts[0].quotaTotal).toBe(0)
    expect(data?.dismissedNotifications).toEqual(['n1'])
  })

  it('preserves valid v2 data', () => {
    const input = {
      version: 2,
      profile: { name: 'Sara', role: 'Owner' },
      workspaces: [{ id: 'ws-a', name: 'A', createdAt: '2026-01-01T00:00:00.000Z' }],
      tools: [],
      accounts: [],
      events: [],
      dismissedNotifications: [],
    }
    const data = normalizeAppData(input)
    expect(data?.profile).toEqual({ name: 'Sara', role: 'Owner' })
    expect(data?.workspaces[0].name).toBe('A')
  })
})

describe('parseImport', () => {
  it('reports invalid JSON separately from a schema mismatch', () => {
    expect(parseImport('{nope')).toEqual({ error: 'invalid' })
    expect(parseImport('{"hello":1}')).toEqual({ error: 'schema' })
  })

  it('accepts a valid exported backup', () => {
    const result = parseImport(JSON.stringify(legacy))
    expect(result.error).toBeUndefined()
    expect(result.data?.version).toBe(2)
    expect(result.data?.accounts).toHaveLength(2)
  })
})
