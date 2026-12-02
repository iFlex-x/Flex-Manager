import type { AppData } from '../core/types'
import { seedData } from '../data/seed'

const KEY = 'flex-manager:data:v1'

/**
 * لایه‌ی ذخیره‌سازی وب (localStorage).
 * برای نسخه‌ی دسکتاپ بعداً همین تابع‌ها با SQLite/فایل جایگزین می‌شوند
 * بدون اینکه UI یا منطق تغییر کند.
 */
export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return seedData()
    const parsed = JSON.parse(raw) as Partial<AppData>
    if (!parsed || !Array.isArray(parsed.accounts) || !Array.isArray(parsed.events)) {
      return seedData()
    }
    return { version: 1, accounts: parsed.accounts, events: parsed.events }
  } catch {
    return seedData()
  }
}

export function saveData(data: AppData): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(data))
  } catch {
    // حالت private / پر بودن فضا — بی‌صدا رد می‌شویم
  }
}

export function clearData(): void {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // ignore
  }
}
