import { describe, expect, it } from 'vitest'
import { DICTS, fmt } from '../../src/i18n/translations'

function flatten(value: unknown, prefix = ''): Array<[string, string]> {
  if (typeof value === 'string') return [[prefix, value]]
  if (!value || typeof value !== 'object') return []
  return Object.entries(value).flatMap(([key, child]) =>
    flatten(child, prefix ? `${prefix}.${key}` : key),
  )
}

const en = flatten(DICTS.en)
const fa = flatten(DICTS.fa)

describe('translations', () => {
  it('has the same keys in English and Persian', () => {
    expect(fa.map(([key]) => key)).toEqual(en.map(([key]) => key))
  })

  it('has no empty or missing strings', () => {
    for (const [key, value] of [...en, ...fa]) {
      expect(value.trim(), key).not.toBe('')
    }
  })

  it('translates core navigation and headings into Persian', () => {
    expect(DICTS.fa.dashboard).toBe('داشبورد')
    expect(DICTS.fa.settingsTitle).toBe('تنظیمات')
    expect(DICTS.fa.welcomeUser).toContain('{name}')
    expect(DICTS.en.welcomeUser).toContain('{name}')
    expect(DICTS.fa.tools).not.toBe(DICTS.en.tools)
  })

  it('fmt replaces every known placeholder and keeps unknown ones', () => {
    expect(fmt('{count} tools in {name}', { count: 3, name: 'Main' })).toBe(
      '3 tools in Main',
    )
    expect(fmt('{missing}', {})).toBe('{missing}')
  })
})
