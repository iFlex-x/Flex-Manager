import type { Account, AccountMetrics, AccountStatus, UsageEvent } from './types'

const DAY = 86_400_000
const BURN_WINDOW_DAYS = 7

/**
 * محاسبه‌ی خالصِ وضعیت یک اکانت. بدون دسترسی به DOM/مرورگر،
 * بنابراین در وب و دسکتاپ یکسان کار می‌کند.
 */
export function metricsFor(
  account: Account,
  events: UsageEvent[],
  now: number = Date.now(),
): AccountMetrics {
  const total = Math.max(0, account.quotaTotal)
  const used = Math.max(0, account.quotaUsed)
  const remaining = Math.max(0, total - used)

  const percentUsed =
    total > 0 ? Math.min(100, (used / total) * 100) : used > 0 ? 100 : 0

  const since = now - BURN_WINDOW_DAYS * DAY
  const burn = events
    .filter((e) => e.accountId === account.id && new Date(e.at).getTime() >= since)
    .reduce((sum, e) => sum + Math.max(0, e.amount), 0)
  const dailyBurn = burn / BURN_WINDOW_DAYS

  const daysLeft = dailyBurn > 0 ? remaining / dailyBurn : null
  const hitDate = daysLeft !== null ? new Date(now + daysLeft * DAY).toISOString() : null

  const resetsAt = account.resetAt ? new Date(account.resetAt).getTime() : null
  const resetsInDays =
    resetsAt !== null && Number.isFinite(resetsAt) ? Math.max(0, (resetsAt - now) / DAY) : null

  let status: AccountStatus = 'ok'
  if (total === 0 && used === 0) status = 'unknown'
  else if (remaining <= 0) status = 'exhausted'
  else if (percentUsed >= 90) status = 'critical'
  else if (percentUsed >= 75) status = 'warning'

  return { remaining, percentUsed, status, dailyBurn, daysLeft, hitDate, resetsInDays }
}

export const STATUS_LABEL: Record<AccountStatus, string> = {
  ok: 'سالم',
  warning: 'نزدیک محدودیت',
  critical: 'بحرانی',
  exhausted: 'تمام‌شده',
  unknown: 'نامشخص',
}
