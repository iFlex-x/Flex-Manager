import type { QuotaUnit } from './types'

const UNIT_LABEL: Record<QuotaUnit, string> = {
  tokens: 'توکن',
  messages: 'پیام',
  requests: 'درخواست',
  credits: 'کردیت',
  usd: 'دلار',
  days: 'روز',
}

const fa = new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 0 })
const faDecimal = new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 2 })

export function formatAmount(value: number, unit: QuotaUnit): string {
  if (!Number.isFinite(value)) return '—'
  const nf = value < 10 ? faDecimal : fa
  return `${nf.format(value)} ${UNIT_LABEL[unit]}`
}

export function formatPercent(value: number): string {
  return `${fa.format(Math.min(100, Math.max(0, value)))}٪`
}

export function formatDays(days: number | null): string {
  if (days === null || !Number.isFinite(days)) return '—'
  if (days <= 0) return 'تمام شده'
  if (days < 1) return 'کمتر از ۱ روز'
  if (days > 999) return 'بیش از ۹۹۹ روز'
  return `${fa.format(days)} روز`
}
