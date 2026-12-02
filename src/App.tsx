import { useEffect, useMemo, useState } from 'react'
import { getProvider } from './core/providers'
import { metricsFor } from './core/quota'
import { formatAmount, formatDays, formatNumber, formatPercent } from './core/format'
import { usageColors } from './core/color'
import { getDict, type Lang } from './i18n/translations'
import { clearData, loadData, saveData } from './platform/storage'
import {
  applyLang,
  applyTheme,
  getStoredLang,
  getStoredTheme,
  saveLang,
  saveTheme,
  type ThemeMode,
} from './platform/preferences'
import type { AppData } from './core/types'

const THEME_OPTIONS: ThemeMode[] = ['system', 'light', 'dark']

export default function App() {
  const [data, setData] = useState<AppData>(() => loadData())
  const [lang, setLang] = useState<Lang>(() => getStoredLang())
  const [theme, setTheme] = useState<ThemeMode>(() => getStoredTheme())

  const t = getDict(lang)

  useEffect(() => {
    saveData(data)
  }, [data])

  useEffect(() => {
    applyLang(lang)
    saveLang(lang)
  }, [lang])

  useEffect(() => {
    applyTheme(theme)
    saveTheme(theme)
  }, [theme])

  // وقتی حالت «سیستم» انتخاب شده، تغییر تم سیستم به‌صورت زنده دنبال می‌شود.
  useEffect(() => {
    if (theme !== 'system') return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => applyTheme('system')
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [theme])

  const rows = useMemo(
    () =>
      data.accounts.map((account) => ({
        account,
        provider: getProvider(account.providerId),
        metrics: metricsFor(account, data.events),
      })),
    [data],
  )

  const risky = rows.filter(
    (r) => r.metrics.status === 'critical' || r.metrics.status === 'exhausted',
  ).length

  const avg = rows.length
    ? rows.reduce((sum, r) => sum + r.metrics.percentUsed, 0) / rows.length
    : 0

  function resetDemo() {
    clearData()
    setData(loadData())
  }

  const themeLabel: Record<ThemeMode, string> = {
    system: t.themeSystem,
    light: t.themeLight,
    dark: t.themeDark,
  }

  return (
    <div className="app">
      <header className="header">
        <div className="brand">
          <span className="logo">FM</span>
          <div>
            <h1>{t.title}</h1>
            <p>{t.subtitle}</p>
          </div>
        </div>

        <div className="controls">
          <div className="seg" role="group" aria-label={t.language}>
            <button
              type="button"
              className={lang === 'en' ? 'active' : ''}
              aria-pressed={lang === 'en'}
              onClick={() => setLang('en')}
            >
              EN
            </button>
            <button
              type="button"
              className={lang === 'fa' ? 'active' : ''}
              aria-pressed={lang === 'fa'}
              onClick={() => setLang('fa')}
            >
              FA
            </button>
          </div>

          <div className="seg" role="group" aria-label={t.theme}>
            {THEME_OPTIONS.map((mode) => (
              <button
                key={mode}
                type="button"
                className={theme === mode ? 'active' : ''}
                aria-pressed={theme === mode}
                onClick={() => setTheme(mode)}
              >
                {themeLabel[mode]}
              </button>
            ))}
          </div>

          <span className="version">{t.version}</span>
        </div>
      </header>

      <section className="stats">
        <div className="stat">
          <span className="stat-value">{formatNumber(rows.length, lang)}</span>
          <span className="stat-label">{t.accounts}</span>
        </div>
        <div className="stat">
          <span className="stat-value">{formatNumber(risky, lang)}</span>
          <span className="stat-label">{t.needAttention}</span>
        </div>
        <div className="stat">
          <span className="stat-value">{formatPercent(avg, lang)}</span>
          <span className="stat-label">{t.avgUsage}</span>
        </div>
      </section>

      <main className="grid">
        {rows.map(({ account, provider, metrics }) => {
          const colors = usageColors(metrics.percentUsed)
          return (
            <article key={account.id} className="card">
              <div className="card-top">
                <span className="dot" style={{ background: provider.color }} />
                <div className="card-title">
                  <strong>{account.label}</strong>
                  <span>
                    {provider.name} · {account.plan}
                  </span>
                </div>
                <span
                  className="badge"
                  style={{ color: colors.solid, background: colors.soft }}
                >
                  {t.status[metrics.status]}
                </span>
              </div>

              <div className="bar">
                <span style={{ width: `${metrics.percentUsed}%`, background: colors.solid }} />
              </div>

              <div className="amounts">
                <span>
                  {formatPercent(metrics.percentUsed, lang)} {t.used}
                </span>
                <span>
                  {formatAmount(metrics.remaining, account.unit, lang)} {t.remaining}
                </span>
              </div>

              <dl className="meta">
                <div>
                  <dt>{t.dailyBurn}</dt>
                  <dd>{formatAmount(metrics.dailyBurn, account.unit, lang)}</dd>
                </div>
                <div>
                  <dt>{t.untilEmpty}</dt>
                  <dd>{formatDays(metrics.daysLeft, lang)}</dd>
                </div>
                <div>
                  <dt>{t.resetsIn}</dt>
                  <dd>{formatDays(metrics.resetsInDays, lang)}</dd>
                </div>
              </dl>

              <div className="card-foot">
                <span className={provider.supportsApi ? 'tag api' : 'tag manual'}>
                  {provider.supportsApi ? t.autoApi : t.manual}
                </span>
                {account.note ? <p className="note">{account.note}</p> : null}
              </div>
            </article>
          )
        })}
      </main>

      <footer className="footer">
        <p>{t.footerNote}</p>
        <button type="button" onClick={resetDemo}>
          {t.resetDemo}
        </button>
      </footer>
    </div>
  )
}
