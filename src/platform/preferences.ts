import type { Lang } from '../i18n/translations'
import type { QuotaUnit } from '../core/types'

export type ThemeMode = 'system' | 'light' | 'dark'

const THEME_KEY = 'flex-manager:theme'
const LANG_KEY = 'flex-manager:lang'
const UNIT_KEY = 'flex-manager:default-unit'

const UNITS: QuotaUnit[] = ['tokens', 'messages', 'requests', 'credits', 'usd', 'days']

function safeGet(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function getStoredTheme(): ThemeMode {
  const value = safeGet(THEME_KEY)
  return value === 'light' || value === 'dark' || value === 'system' ? value : 'dark'
}

export function getStoredLang(): Lang {
  return safeGet(LANG_KEY) === 'fa' ? 'fa' : 'en'
}

export function applyTheme(mode: ThemeMode): void {
  const prefersDark =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  const dark = mode === 'dark' || (mode === 'system' && prefersDark)
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
}

export function applyLang(lang: Lang): void {
  document.documentElement.lang = lang
  document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr'
}

export function saveTheme(mode: ThemeMode): void {
  try {
    localStorage.setItem(THEME_KEY, mode)
  } catch {
    // ignore
  }
}

export function saveLang(lang: Lang): void {
  try {
    localStorage.setItem(LANG_KEY, lang)
  } catch {
    // ignore
  }
}

export function getDefaultUnit(): QuotaUnit {
  const value = safeGet(UNIT_KEY)
  return UNITS.includes(value as QuotaUnit) ? (value as QuotaUnit) : 'tokens'
}

export function saveDefaultUnit(unit: QuotaUnit): void {
  try {
    localStorage.setItem(UNIT_KEY, unit)
  } catch {
    // ignore
  }
}

const REDUCED_MOTION_KEY = 'flex-manager:reduced-motion'

export function getReducedMotion(): boolean {
  try {
    return localStorage.getItem(REDUCED_MOTION_KEY) === 'true'
  } catch {
    return false
  }
}

export function saveReducedMotion(value: boolean): void {
  try {
    localStorage.setItem(REDUCED_MOTION_KEY, value ? 'true' : 'false')
  } catch {
    // ignore
  }
}

/** قبل از رندر اجرا می‌شود تا فلشِ تم/زبان دیده نشود. */
export function initPreferences(): void {
  applyTheme(getStoredTheme())
  applyLang(getStoredLang())
}
