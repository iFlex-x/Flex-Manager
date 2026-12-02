import { useEffect, useMemo, useState } from 'react'
import { getProvider } from './core/providers'
import { metricsFor } from './core/quota'
import { formatNumber, formatPercent } from './core/format'
import { getDict, type Lang } from './i18n/translations'
import { clearData, loadData, saveData } from './platform/storage'
import {
  applyLang, applyTheme, getStoredLang, getStoredTheme, saveLang, saveTheme, type ThemeMode,
} from './platform/preferences'
import type { AppData } from './core/types'
import { APP_VERSION } from './core/version'
import AddAccountDialog from './components/AddAccountDialog'
import UsageEntryDialog from './components/UsageEntryDialog'

import './components/dialog.css'

const THEME_OPTIONS: ThemeMode[] = ['system', 'light', 'dark']

export default function App() {
  const [data, setData] = useState<AppData>(() => loadData())
  const [lang, setLang] = useState<Lang>(() => getStoredLang())
  const [theme, setTheme] = useState<ThemeMode>(() => getStoredTheme())
  const [activeSection, setActiveSection] = useState('dashboard')
  const [addOpen, setAddOpen] = useState(false)
  const [usageOpen, setUsageOpen] = useState(false)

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

  const themeLabel: Record<ThemeMode, string> = {
    system: t.themeSystem,
    light: t.themeLight,
    dark: t.themeDark,
  }

  const nav = [
    { id: 'dashboard', label: t.dashboard || 'Dashboard', icon: '📊' },
    { id: 'accounts', label: t.accounts || 'Accounts', icon: '🔑' },
    { id: 'usage', label: t.usage || 'Usage', icon: '📈' },
    { id: 'settings', label: t.settings || 'Settings', icon: '⚙️' },
  ]

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="logo">FM</span>
          <span className="sidebar-title">{t.title}</span>
        </div>
        <nav className="nav">
          {nav.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${activeSection === item.id ? 'active' : ''}`}
              onClick={() => setActiveSection(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
      </aside>

      <main className="content">
        <header className="content-header">
          <div className="welcome">
            <h1>{t.welcomeBack || 'Welcome back'} {rows.length ? 'Ario' : ''}</h1>
            <p>{t.welcomeSub || 'Showing data for workspace “Main Workspace”'}</p>
          </div>
          <div className="top-actions">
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
            <button type="button" className="btn-add" onClick={() => setAddOpen(true)}>
              ✨ {t.addTool || 'Add tool'}
            </button>
            <button type="button" className="btn-add" onClick={() => setUsageOpen(true)}>
              📝 {t.logUsage || 'Log usage'}
            </button>
          </div>
        </header>

        <section className="stats">
          <StatCard
            title={t.totalTools || 'Total tools'}
            value={formatNumber(rows.length, lang)}
            sub={`${rows.filter((r) => r.account.plan === 'Pay-as-you-go').length} ${t.connected || 'connected'} · ${rows.filter((r) => r.account.plan === 'Free').length} ${t.disconnected || 'disconnected'}`}
            icon="🛠️"
          />
          <StatCard
            title={t.accounts || 'Accounts'}
            value={formatNumber(rows.length, lang)}
            sub={`${risky} ${t.needAttention || 'need attention'}`}
            icon="🔑"
          />
          <StatCard
            title={t.avgUsage || 'Avg usage'}
            value={formatPercent(avg, lang)}
            sub={t.allSystems || 'All systems operational'}
            icon="📈"
          />
          <StatCard
            title={t.notifications || 'Notifications'}
            value="4"
            sub="unread"
            icon="🔔"
          />
        </section>

        <section className="grid-2">
          <Panel title={t.usageChart || 'Usage · Last 14 days'} sub={t.usageChartSub || 'Total time spent in your tools per day'} grow>
            <div className="chart-area">{t.noData || 'No usage recorded in this period'}</div>
            <div className="chart-x-axis">
              {['Nov 19', 'Nov 21', 'Nov 23', 'Nov 25', 'Nov 27', 'Nov 29', 'Dec 1'].map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>
          </Panel>

          <Panel title={t.topTools || 'Top tools'} sub={t.topToolsSub || 'By time · Last 30 days'}>
            <ol className="top-list">
              {rows.slice(0, 3).map(({ account }) => (
                <li key={account.id}>
                  <span className="tool-name">{account.label}</span>
                  <span className="tool-time">0s</span>
                </li>
              ))}
            </ol>
          </Panel>
        </section>

        <section className="grid-2">
          <Panel title={t.quickAccess || 'Quick access'} sub={t.quickAccessSub || 'Pinned and most used tools'}>
            <div className="quick-list">
              {rows.map(({ account }) => (
                <div key={account.id} className="quick-item">
                  <span className="quick-avatar">{account.label.charAt(0)}</span>
                  <div className="quick-info">
                    <div className="quick-name">{account.label}</div>
                    <div className="quick-meta">{account.unit === 'usd' ? '$ Pay-as-you-go' : 'Free plan'}</div>
                  </div>
                  <button type="button" className="btn-launch">▶ {t.launch || 'Launch'}</button>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title={t.toolsByCategory || 'Tools by category'}>
            <div className="donut-wrap">
              <div className="donut">
                <svg className="donut-ring" viewBox="0 0 40 40">
                  <circle cx="20" cy="20" r="16" stroke="var(--border)" strokeWidth="8" fill="none" />
                  <circle cx="20" cy="20" r="16" stroke="var(--accent)" strokeWidth="8" fill="none" strokeDasharray="50 100" />
                </svg>
                <div className="donut-center">{rows.length}</div>
              </div>
              <ul className="donut-legend">
                <li>
                  <span className="dot dot-ai" /> {t.aiAssistant || 'AI Assistant'} <span>1</span>
                </li>
                <li>
                  <span className="dot dot-dev" /> {t.developerTool || 'Developer tool'} <span>1</span>
                </li>
                <li>
                  <span className="dot dot-idle" /> {t.idle || 'Idle'} <span>1</span>
                </li>
              </ul>
            </div>
          </Panel>
        </section>

        <section className="full-width">
          <Panel title={t.recentActivity || 'Recent activity'} sub={t.recentActivitySub || 'Latest activity across your tools'}>
            <ul className="activity-list">
              {[
                { time: '3h ago', text: `${t.sessionStarted || 'Session started'} · Lm Arena`, type: 'usage' },
                { time: '3h ago', text: `${t.toolCreated || 'Tool created'} · Lm Arena`, type: 'tool' },
                { time: '5h ago', text: `${t.accountAdded || 'Account added'} · DeepSeek`, type: 'account' },
              ].map((e) => (
                <li key={e.time} className={`activity-item activity-${e.type}`}>
                  <span className="activity-time">{e.time}</span>
                  {e.text}
                </li>
              ))}
            </ul>
          </Panel>
        </section>

        <footer className="footer">
          <p>{t.footerNote || 'Data is stored only in this browser (localStorage).'}</p>
          <span className="footer-version">{APP_VERSION}</span>
          <button type="button" onClick={() => { clearData(); setData(loadData()) }}>
            {t.resetDemo || 'Reset demo data'}
          </button>
        </footer>

        <AddAccountDialog
          open={addOpen}
          onClose={() => setAddOpen(false)}
          onSave={(acc) => setData({ ...data, accounts: [...data.accounts, acc] })}
        />
        <UsageEntryDialog
          open={usageOpen}
          accounts={data.accounts}
          onClose={() => setUsageOpen(false)}
          onSave={(evt) => setData({ ...data, events: [...data.events, evt] })}
        />
      </main>
    </div>
  )
}

function StatCard(props: { title: string; value: string; sub: string; icon: string }) {
  return (
    <div className="stat-card">
      <div className="stat-header">
        <span className="stat-title">{props.title}</span>
        <span className="stat-badge">{props.icon}</span>
      </div>
      <div className="stat-value">{props.value}</div>
      <div className="stat-sub">{props.sub}</div>
    </div>
  )
}

function Panel(props: { title: string; sub?: string; grow?: boolean; children: React.ReactNode }) {
  return (
    <div className={`panel ${props.grow ? 'panel-grow' : ''}`}>
      <div className="panel-header">
        <div>
          <div className="panel-title">{props.title}</div>
          {props.sub ? <div className="panel-sub">{props.sub}</div> : null}
        </div>
        <span className="panel-badge">Details ↗</span>
      </div>
      <div className="panel-body">{props.children}</div>
    </div>
  )
}
