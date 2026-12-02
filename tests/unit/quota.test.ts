import { describe, expect, it } from 'vitest'
import { metricsFor } from '../../src/core/quota'
import type { Account, UsageEvent } from '../../src/core/types'

const DAY = 86_400_000
const NOW = Date.UTC(2026, 11, 2, 12, 0, 0)

function account(overrides: Partial<Account> = {}): Account {
  return {
    id: 'acc-1',
    workspaceId: 'ws-main',
    providerId: 'deepseek',
    label: 'DeepSeek',
    plan: 'API',
    unit: 'usd',
    limitKind: 'balance',
    quotaTotal: 20,
    quotaUsed: 16.4,
    createdAt: new Date(NOW - 30 * DAY).toISOString(),
    updatedAt: new Date(NOW).toISOString(),
    ...overrides,
  }
}

function event(amount: number, daysAgo: number): UsageEvent {
  return {
    id: `evt-${amount}-${daysAgo}`,
    workspaceId: 'ws-main',
    accountId: 'acc-1',
    amount,
    durationSec: 600,
    at: new Date(NOW - daysAgo * DAY).toISOString(),
  }
}

describe('metricsFor', () => {
  it('computes remaining quota, percentage and warning status', () => {
    const metrics = metricsFor(account(), [], NOW)
    expect(metrics.remaining).toBeCloseTo(3.6)
    expect(metrics.percentUsed).toBeCloseTo(82)
    expect(metrics.status).toBe('warning')
    expect(metrics.daysLeft).toBeNull()
  })

  it('marks an exhausted account when nothing remains', () => {
    const metrics = metricsFor(account({ quotaUsed: 20 }), [], NOW)
    expect(metrics.remaining).toBe(0)
    expect(metrics.percentUsed).toBe(100)
    expect(metrics.status).toBe('exhausted')
  })

  it('marks an unknown account when quota is empty', () => {
    const metrics = metricsFor(account({ quotaTotal: 0, quotaUsed: 0 }), [], NOW)
    expect(metrics.status).toBe('unknown')
    expect(metrics.percentUsed).toBe(0)
  })

  it('uses the last 7 days of events for the daily burn rate', () => {
    const events = [event(7, 1), event(7, 3), event(999, 10)]
    const metrics = metricsFor(account(), events, NOW)
    expect(metrics.dailyBurn).toBeCloseTo(2)
    expect(metrics.daysLeft).toBeCloseTo(1.8)
    expect(metrics.hitDate).not.toBeNull()
  })

  it('ignores negative usage amounts', () => {
    const metrics = metricsFor(account({ quotaUsed: 1 }), [event(-50, 1)], NOW)
    expect(metrics.dailyBurn).toBe(0)
    expect(metrics.daysLeft).toBeNull()
  })

  it('clamps percentage at 100 for over-quota accounts', () => {
    const metrics = metricsFor(account({ quotaUsed: 50 }), [], NOW)
    expect(metrics.percentUsed).toBe(100)
    expect(metrics.remaining).toBe(0)
    expect(metrics.status).toBe('exhausted')
  })

  it('reports days until reset only for future reset dates', () => {
    const future = new Date(NOW + 5 * DAY).toISOString()
    expect(metricsFor(account({ resetAt: future }), [], NOW).resetsInDays).toBeCloseTo(5)
    const past = new Date(NOW - 2 * DAY).toISOString()
    expect(metricsFor(account({ resetAt: past }), [], NOW).resetsInDays).toBe(0)
  })
})
