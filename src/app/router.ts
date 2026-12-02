import type { Dict } from '../i18n/translations'

export const SECTIONS = [
  'dashboard',
  'tools',
  'accounts',
  'workspaces',
  'usage',
  'activity',
  'backup',
  'settings',
] as const

export type Section = (typeof SECTIONS)[number]

export function isSection(value: string): value is Section {
  return (SECTIONS as readonly string[]).includes(value)
}

const BASE = import.meta.env.BASE_URL.replace(/\/+$/, '')

/** مسیر واقعی هر بخش؛ روی GitHub Pages با base پروژه ساخته می‌شود. */
export function sectionPath(section: Section): string {
  return section === 'dashboard' ? `${BASE}/` : `${BASE}/${section}`
}

/** بخش را از pathname فعلی می‌خواند (با در نظر گرفتن base پروژه). */
export function readSection(): Section {
  const raw = window.location.pathname
  const path =
    BASE && (raw === BASE || raw.startsWith(`${BASE}/`)) ? raw.slice(BASE.length) : raw
  const clean = path.replace(/^\/+|\/+$/g, '')
  return isSection(clean) ? clean : 'dashboard'
}

export function sectionTitle(section: Section, t: Dict): string {
  switch (section) {
    case 'tools':
      return t.tools
    case 'accounts':
      return t.accounts
    case 'workspaces':
      return t.workspaces
    case 'usage':
      return t.usage
    case 'activity':
      return t.activity
    case 'backup':
      return t.backup
    case 'settings':
      return t.settings
    case 'dashboard':
    default:
      return t.dashboard
  }
}
