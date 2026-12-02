import type { QuotaUnit } from './types'
import { DICTS, type Lang } from '../i18n/translations'

function localeOf(lang: Lang): string {
  return lang === 'fa' ? 'fa-IR' : 'en-US'
}

export function formatNumber(value: number, lang: Lang, maxFractionDigits = 0): string {
  if (!Number.isFinite(value)) return '—'
  return new Intl.NumberFormat(localeOf(lang), { maximumFractionDigits: maxFractionDigits }).format(
    value,
  )
}

export function formatAmount(value: number, unit: QuotaUnit, lang: Lang): string {
  if (!Number.isFinite(value)) return '—'
  const digits = value < 10 ? 2 : 0
  return `${formatNumber(value, lang, digits)} ${DICTS[lang].units[unit]}`
}

export function formatPercent(value: number, lang: Lang): string {
  const p = Math.min(100, Math.max(0, value))
  const n = formatNumber(p, lang, 0)
  return lang === 'fa' ? `${n}٪` : `${n}%`
}

export function formatDays(days: number | null, lang: Lang): string {
  const d = DICTS[lang]
  if (days === null || !Number.isFinite(days)) return d.notAvailable
  if (days <= 0) return d.exhaustedMsg
  if (days < 1) return d.lessThanOneDay
  if (days > 999) return d.moreThan999
  return `${formatNumber(days, lang, 0)} ${d.dayUnit}`
}
