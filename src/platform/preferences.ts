import type { Lang } from '../i18n/translations'
import type { QuotaUnit } from '../core/types'

export type ThemeMode = 'system' | 'light' | 'dark'
export type AccentColor = 'green' | 'blue' | 'violet' | 'orange' | 'rose' | 'teal'

const THEME_KEY = 'flex-manager:theme'
const LANG_KEY = 'flex-manager:lang'
const UNIT_KEY = 'flex-manager:default-unit'
const ACCENT_KEY = 'flex-manager:accent'

const UNITS: QuotaUnit[] = ['tokens', 'messages', 'requests', 'credits', 'usd', 'days']
export const ACCENT_COLORS: AccentColor[] = ['green', 'blue', 'violet', 'orange', 'rose', 'teal']

const ACCENT_PALETTES: Record<AccentColor, { dark: Record<string, string>; light: Record<string, string> }> = {
  green: {
    dark: { '--accent': '#22c55e', '--accent-strong': '#16a34a', '--accent-text': '#4ade80', '--accent-soft': 'rgba(34,197,94,0.12)', '--sidebar-active-bg': 'rgba(34,197,94,0.09)' },
    light: { '--accent': '#16a34a', '--accent-strong': '#15803d', '--accent-text': '#15803d', '--accent-soft': 'rgba(22,163,74,0.1)', '--sidebar-active-bg': 'rgba(22,163,74,0.08)' },
  },
  blue: {
    dark: { '--accent': '#3b82f6', '--accent-strong': '#2563eb', '--accent-text': '#60a5fa', '--accent-soft': 'rgba(59,130,246,0.12)', '--sidebar-active-bg': 'rgba(59,130,246,0.09)' },
    light: { '--accent': '#2563eb', '--accent-strong': '#1d4ed8', '--accent-text': '#2563eb', '--accent-soft': 'rgba(37,99,235,0.1)', '--sidebar-active-bg': 'rgba(37,99,235,0.08)' },
  },
  violet: {
    dark: { '--accent': '#8b5cf6', '--accent-strong': '#7c3aed', '--accent-text': '#a78bfa', '--accent-soft': 'rgba(139,92,246,0.12)', '--sidebar-active-bg': 'rgba(139,92,246,0.09)' },
    light: { '--accent': '#7c3aed', '--accent-strong': '#6d28d9', '--accent-text': '#7c3aed', '--accent-soft': 'rgba(124,58,237,0.1)', '--sidebar-active-bg': 'rgba(124,58,237,0.08)' },
  },
  orange: {
    dark: { '--accent': '#f97316', '--accent-strong': '#ea580c', '--accent-text': '#fb923c', '--accent-soft': 'rgba(249,115,22,0.12)', '--sidebar-active-bg': 'rgba(249,115,22,0.09)' },
    light: { '--accent': '#ea580c', '--accent-strong': '#c2410c', '--accent-text': '#ea580c', '--accent-soft': 'rgba(234,88,12,0.1)', '--sidebar-active-bg': 'rgba(234,88,12,0.08)' },
  },
  rose: {
    dark: { '--accent': '#f43f5e', '--accent-strong': '#e11d48', '--accent-text': '#fb7185', '--accent-soft': 'rgba(244,63,94,0.12)', '--sidebar-active-bg': 'rgba(244,63,94,0.09)' },
    light: { '--accent': '#e11d48', '--accent-strong': '#be123c', '--accent-text': '#e11d48', '--accent-soft': 'rgba(225,29,72,0.1)', '--sidebar-active-bg': 'rgba(225,29,72,0.08)' },
  },
  teal: {
    dark: { '--accent': '#14b8a6', '--accent-strong': '#0d9488', '--accent-text': '#2dd4bf', '--accent-soft': 'rgba(20,184,166,0.12)', '--sidebar-active-bg': 'rgba(20,184,166,0.09)' },
    light: { '--accent': '#0d9488', '--accent-strong': '#0f766e', '--accent-text': '#0d9488', '--accent-soft': 'rgba(13,148,136,0.1)', '--sidebar-active-bg': 'rgba(13,148,136,0.08)' },
  },
}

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

export function getStoredAccent(): AccentColor {
  const value = safeGet(ACCENT_KEY) as AccentColor | null
  return value && ACCENT_COLORS.includes(value) ? value : 'green'
}

export function applyAccent(accent: AccentColor, mode?: ThemeMode): void {
  const themeMode = mode ?? getStoredTheme()
  const prefersDark =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  const dark = themeMode === 'dark' || (themeMode === 'system' && prefersDark)
  const palette = ACCENT_PALETTES[accent][dark ? 'dark' : 'light']
  const root = document.documentElement
  for (const [key, val] of Object.entries(palette)) root.style.setProperty(key, val)
  root.dataset.accent = accent
}

export function applyTheme(mode: ThemeMode): void {
  const prefersDark =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  const dark = mode === 'dark' || (mode === 'system' && prefersDark)
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  applyAccent(getStoredAccent(), mode)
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

export function saveAccent(accent: AccentColor): void {
  try {
    localStorage.setItem(ACCENT_KEY, accent)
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
