import { useState } from 'react'
import {
  DatabaseBackup,
  ExternalLink,
  Info,
  Languages,
  Monitor,
  Moon,
  Sun,
  UserRound,
} from 'lucide-react'
import { useApp } from '../app/context'
import { REPO_URL, RELEASE_URL } from '../core/links'
import { APP_VERSION } from '../core/version'
import type { QuotaUnit } from '../core/types'
import { type AccentColor, type ThemeMode } from '../platform/preferences'
import PageHeader from '../components/PageHeader'
import Panel from '../components/Panel'

const UNITS: QuotaUnit[] = ['tokens', 'messages', 'requests', 'credits', 'usd', 'days']
const THEMES: { id: ThemeMode; icon: typeof Sun; key: 'themeSystem' | 'themeLight' | 'themeDark' }[] = [
  { id: 'system', icon: Monitor, key: 'themeSystem' },
  { id: 'light', icon: Sun, key: 'themeLight' },
  { id: 'dark', icon: Moon, key: 'themeDark' },
]

const ACCENT_META: { id: AccentColor; key: 'accentGreen' | 'accentBlue' | 'accentViolet' | 'accentOrange' | 'accentRose' | 'accentTeal'; color: string }[] = [
  { id: 'green', key: 'accentGreen', color: '#22c55e' },
  { id: 'blue', key: 'accentBlue', color: '#3b82f6' },
  { id: 'violet', key: 'accentViolet', color: '#8b5cf6' },
  { id: 'orange', key: 'accentOrange', color: '#f97316' },
  { id: 'rose', key: 'accentRose', color: '#f43f5e' },
  { id: 'teal', key: 'accentTeal', color: '#14b8a6' },
]

export default function SettingsPage() {
  const {
    data,
    t,
    lang,
    theme,
    accentColor,
    defaultUnit,
    reducedMotion,
    setReducedMotion,
    setLanguage,
    setTheme,
    setAccentColor,
    setDefaultUnit,
    updateProfile,
    notify,
    navigate,
  } = useApp()
  const [name, setName] = useState(data.profile.name)
  const [role, setRole] = useState(data.profile.role)

  function saveProfile(event: React.FormEvent) {
    event.preventDefault()
    if (!name.trim()) return
    updateProfile({ name: name.trim(), role: role.trim() })
    notify(t.saved)
  }

  return (
    <div>
      <PageHeader title={t.settingsTitle} subtitle={t.settingsSubtitle} />

      <div className="settings-grid">
        <Panel title={t.profile} action={<UserRound size={16} className="panel-icon" aria-hidden="true" />}>
          <form className="settings-form" onSubmit={saveProfile}>
            <div className="profile-preview">
              <span className="avatar avatar-lg" aria-hidden="true">
                {name.trim().charAt(0) || 'F'}
              </span>
              <div>
                <strong>{name.trim() || t.displayName}</strong>
                <span>{role.trim() || t.role}</span>
              </div>
            </div>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="settings-name">{t.displayName}</label>
                <input
                  id="settings-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="settings-role">{t.role}</label>
                <input
                  id="settings-role"
                  value={role}
                  onChange={(event) => setRole(event.target.value)}
                />
              </div>
            </div>
            <div className="settings-form-actions">
              <button type="submit" className="btn btn-primary">
                {t.saveChanges}
              </button>
            </div>
          </form>
        </Panel>

        <Panel
          title={t.preferences}
          subtitle={t.preferencesSaved}
          action={<Languages size={16} className="panel-icon" aria-hidden="true" />}
        >
          <div className="setting-block">
            <div className="setting-label">
              <strong>{t.language}</strong>
            </div>
            <div className="segmented" role="group" aria-label={t.language}>
              <button
                type="button"
                className={lang === 'en' ? 'is-active' : ''}
                aria-pressed={lang === 'en'}
                onClick={() => setLanguage('en')}
              >
                English
              </button>
              <button
                type="button"
                className={lang === 'fa' ? 'is-active' : ''}
                aria-pressed={lang === 'fa'}
                onClick={() => setLanguage('fa')}
              >
                فارسی
              </button>
            </div>
          </div>

          <div className="setting-block">
            <div className="setting-label">
              <strong>{t.theme}</strong>
            </div>
            <div className="segmented segmented-icons" role="group" aria-label={t.theme}>
              {THEMES.map((item) => {
                const Icon = item.icon
                return (
                  <button
                    type="button"
                    key={item.id}
                    className={theme === item.id ? 'is-active' : ''}
                    aria-pressed={theme === item.id}
                    onClick={() => setTheme(item.id)}
                  >
                    <Icon size={14} aria-hidden="true" />
                    {t[item.key]}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="setting-block">
            <div className="setting-label">
              <strong>{t.accentColor}</strong>
            </div>
            <div className="accent-swatches" role="group" aria-label={t.accentColor}>
              {ACCENT_META.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`accent-swatch${accentColor === item.id ? ' is-active' : ''}`}
                  aria-pressed={accentColor === item.id}
                  aria-label={t[item.key]}
                  title={t[item.key]}
                  onClick={() => setAccentColor(item.id)}
                >
                  <span style={{ background: item.color }} />
                </button>
              ))}
            </div>
          </div>

          <div className="setting-block">
            <div className="setting-label">
              <strong>{t.defaultUnit}</strong>
              <span>{t.defaultUnitHint}</span>
            </div>
            <select
              value={defaultUnit}
              onChange={(event) => setDefaultUnit(event.target.value as QuotaUnit)}
              aria-label={t.defaultUnit}
            >
              {UNITS.map((unit) => (
                <option key={unit} value={unit}>
                  {t.units[unit]}
                </option>
              ))}
            </select>
          </div>

          <div className="setting-block">
            <div className="setting-label">
              <strong>{t.reducedMotion}</strong>
            </div>
            <div className="segmented">
              {['no-preference', 'reduce'].map((value) => {
                const isActive = reducedMotion ? value === 'reduce' : value === 'no-preference'
                return (
                  <button
                    key={value}
                    type="button"
                    className={isActive ? 'is-active' : ''}
                    aria-pressed={isActive}
                    onClick={() => setReducedMotion(value === 'reduce')}
                  >
                    {value === 'reduce' ? t.reducedMotion : t.noPreference}
                  </button>
                )
              })}
            </div>
          </div>
        </Panel>

        <Panel title={t.dataSection} action={<DatabaseBackup size={16} className="panel-icon" aria-hidden="true" />}>
          <div className="data-link">
            <p>{t.localOnlyNote}</p>
            <button type="button" className="btn btn-ghost" onClick={() => navigate('backup')}>
              <DatabaseBackup size={15} aria-hidden="true" />
              {t.backupLink}
            </button>
          </div>
        </Panel>

        <Panel title={t.about} action={<Info size={16} className="panel-icon" aria-hidden="true" />}>
          <div className="about-block">
            <p>{t.aboutText}</p>
            <dl className="about-list">
              <div>
                <dt>{t.version}</dt>
                <dd dir="ltr">{APP_VERSION}</dd>
              </div>
              <div>
                <dt>{t.localFirst}</dt>
                <dd>{t.noBackend}</dd>
              </div>
              <div>
                <dt>{t.repository}</dt>
                <dd>
                  <a href={REPO_URL} target="_blank" rel="noreferrer noopener">
                    iFlex-x/Flex-Manager
                    <ExternalLink size={12} aria-hidden="true" />
                  </a>
                </dd>
              </div>
              <div>
                <dt>{t.release}</dt>
                <dd>
                  <a href={RELEASE_URL} target="_blank" rel="noreferrer noopener">
                    {APP_VERSION}
                    <ExternalLink size={12} aria-hidden="true" />
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        </Panel>
      </div>

      <p className="page-footnote">{t.footerNote}</p>
    </div>
  )
}
