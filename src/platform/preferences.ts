import type { Lang } from '../i18n/translations'

export type ThemeMode = 'system' | 'light' | 'dark'

const THEME_KEY = 'flex-manager:theme'
const LANG_KEY = 'flex-manager:lang'

function safeGet(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function getStoredTheme(): ThemeMode {
  const value = safeGet(THEME_KEY)
  return value === 'light' || value === 'dark' || value === 'system' ? value : 'system'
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

/** قبل از رندر اجرا می‌شود تا فلشِ تم/زبان دیده نشود. */
export function initPreferences(): void {
  applyTheme(getStoredTheme())
  applyLang(getStoredLang())
}
