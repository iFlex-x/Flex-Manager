import { useState, type CSSProperties } from 'react'
import {
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  ShieldAlert,
  Trash2,
  Zap,
} from 'lucide-react'
import { useApp } from '../app/context'
import { connectionFor, maskKey } from '../core/apiConnection'
import { formatDateTime } from '../core/derive'
import { apiProviders } from '../core/providers'
import { fmt, type Dict } from '../i18n/translations'
import type { ApiErrorKind, ApiStatus, FreeTierKind, ProviderDef } from '../core/types'

const FREE_TIER_KEYS = {
  freeTier: 'freeTierFree',
  trialCredits: 'freeTierTrial',
  monthlyCredits: 'freeTierMonthly',
  freeModels: 'freeTierModels',
  freeTokens: 'freeTierTokens',
} as const satisfies Record<FreeTierKind, keyof Dict>

const STATUS_KEYS = {
  connected: 'apiConnected',
  invalid: 'apiInvalid',
  error: 'apiError',
  untested: 'apiUntested',
} as const satisfies Record<ApiStatus, keyof Dict>

const STATUS_CLASS: Record<ApiStatus, string> = {
  connected: 'status-ok',
  invalid: 'status-critical',
  error: 'status-warning',
  untested: 'status-unknown',
}

function errorText(t: Dict, error?: ApiErrorKind): string {
  switch (error) {
    case 'missing':
      return t.apiTestMissing
    case 'invalid':
      return t.apiTestInvalid
    case 'rateLimit':
      return t.apiTestRateLimit
    case 'network':
      return t.apiTestNetwork
    case 'timeout':
      return t.apiTestTimeout
    case 'http':
      return t.apiTestHttp
    default:
      return t.apiError
  }
}

export default function ApiVault() {
  const { data, t, lang, testApiConnection, removeApiConnection, confirm, notify } = useApp()
  const providers = apiProviders()
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [visible, setVisible] = useState<Record<string, boolean>>({})
  const [testing, setTesting] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  const allProviders = providers
  const filteredProviders = allProviders.filter(
    (provider) =>
      !search ||
      provider.name.toLowerCase().includes(search.toLowerCase()) ||
      provider.short.toLowerCase().includes(search.toLowerCase()) ||
      provider.id.toLowerCase().includes(search.toLowerCase()),
  )

  const configured = filteredProviders.filter(
    (provider) => connectionFor(data.apiConnections, provider.id)?.key,
  ).length
  const connected = filteredProviders.filter(
    (provider) => connectionFor(data.apiConnections, provider.id)?.status === 'connected',
  ).length
  const busy = testing !== null

  function draftFor(provider: ProviderDef): string {
    if (provider.id in drafts) return drafts[provider.id]
    return connectionFor(data.apiConnections, provider.id)?.key ?? ''
  }

  function updateDraft(providerId: string, value: string) {
    setDrafts((previous) => ({ ...previous, [providerId]: value }))
  }

  async function test(provider: ProviderDef) {
    const value = draftFor(provider)
    if (!value.trim()) {
      notify(t.apiKeyRequired)
      return
    }

    setTesting(provider.id)
    const result = await testApiConnection(provider.id, value)
    setTesting(null)
    setDrafts((previous) => ({ ...previous, [provider.id]: value.trim() }))

    if (result.status === 'connected') {
      notify(`${provider.name} — ${t.apiConnected}`)
    } else {
      notify(`${provider.name} — ${errorText(t, result.error)}`)
    }
  }

  function remove(provider: ProviderDef) {
    confirm({
      title: t.removeApiKey,
      body: fmt(t.confirmDeleteBody, { name: provider.name }),
      confirmLabel: t.deleteNow,
      cancelLabel: t.cancel,
      danger: true,
      onConfirm: () => {
        removeApiConnection(provider.id)
        setDrafts((previous) => {
          const next = { ...previous }
          delete next[provider.id]
          return next
        })
        notify(t.apiKeyRemoved)
      },
    })
  }

  return (
    <div className="api-vault">
      <div className="api-security">
        <span className="api-security-icon" aria-hidden="true">
          <ShieldAlert size={19} />
        </span>
        <div className="api-security-text">
          <h3>{t.apiSecurityTitle}</h3>
          <p>{t.apiSecurityBody}</p>
          <p className="api-direct-note">{t.apiDirectNote}</p>
        </div>
      </div>

      <div className="api-toolbar">
        <span className="api-count">
          {fmt(t.providersConfigured, { count: configured, total: allProviders.length })}
        </span>
        <span className="api-count is-connected">
          {fmt(t.providersConnected, { count: connected })}
        </span>
        <span className="api-free-note">{t.freeTierNote}</span>
        <input
          className="api-search"
          type="search"
          placeholder={t.providersSearch}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      <div className="api-grid">
        {filteredProviders.map((provider) => {
          const connection = connectionFor(data.apiConnections, provider.id)
          const status: ApiStatus = connection?.status ?? 'untested'
          const isTesting = testing === provider.id
          const value = draftFor(provider)
          const isVisible = Boolean(visible[provider.id])
          const showError =
            connection && (connection.status === 'invalid' || connection.status === 'error')

          return (
            <article
              className="api-card"
              key={provider.id}
              data-api-provider={provider.id}
            >
              <header className="api-card-head">
                <div className="api-card-title">
                  <span
                    className="provider-badge"
                    style={{ '--provider-color': provider.color } as CSSProperties}
                    aria-hidden="true"
                  >
                    {provider.short}
                  </span>
                  <div>
                    <h3>{provider.name}</h3>
                    {provider.api ? (
                      <span className="chip">{t[FREE_TIER_KEYS[provider.api.freeTier]]}</span>
                    ) : null}
                  </div>
                </div>
                <span className={`status-pill ${STATUS_CLASS[status]}`}>
                  {t[STATUS_KEYS[status]]}
                </span>
              </header>

              <div className="api-card-body">
                <label className="api-key-label" htmlFor={`api-key-${provider.id}`}>
                  {t.apiKey}
                </label>
                <div className="api-key-input">
                  <KeyRound size={14} aria-hidden="true" />
                  <input
                    id={`api-key-${provider.id}`}
                    type={isVisible ? 'text' : 'password'}
                    value={value}
                    onChange={(event) => updateDraft(provider.id, event.target.value)}
                    placeholder={t.apiKeyPlaceholder}
                    autoComplete="off"
                    spellCheck={false}
                    disabled={isTesting}
                  />
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() =>
                      setVisible((previous) => ({
                        ...previous,
                        [provider.id]: !previous[provider.id],
                      }))
                    }
                    aria-label={isVisible ? t.hideKey : t.showKey}
                    title={isVisible ? t.hideKey : t.showKey}
                  >
                    {isVisible ? (
                      <EyeOff size={15} aria-hidden="true" />
                    ) : (
                      <Eye size={15} aria-hidden="true" />
                    )}
                  </button>
                </div>

                {connection ? (
                  <div className="api-meta">
                    <span className="api-masked">{maskKey(connection.key)}</span>
                    <span>
                      {connection.lastCheckedAt
                        ? fmt(t.apiLastChecked, {
                            time: formatDateTime(connection.lastCheckedAt, lang),
                          })
                        : t.apiNeverTested}
                    </span>
                  </div>
                ) : (
                  <p className="api-key-hint">{t.apiKeyHint}</p>
                )}

                {showError ? (
                  <p className="api-error">{errorText(t, connection?.lastError)}</p>
                ) : null}
              </div>

              <footer className="api-card-foot">
                <a
                  className="link-btn"
                  href={provider.api?.keyUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  <ExternalLink size={13} aria-hidden="true" />
                  {t.getApiKey}
                </a>
                <div className="api-card-actions">
                  {connection ? (
                    <button
                      type="button"
                      className="icon-btn is-danger"
                      onClick={() => remove(provider)}
                      aria-label={`${t.removeApiKey} ${provider.name}`}
                      title={t.removeApiKey}
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => test(provider)}
                    disabled={busy || !value.trim()}
                  >
                    {isTesting ? (
                      <Loader2 size={14} className="spin" aria-hidden="true" />
                    ) : (
                      <Zap size={14} aria-hidden="true" />
                    )}
                    {isTesting ? t.testingConnection : t.testConnection}
                  </button>
                </div>
              </footer>
            </article>
          )
        })}
      </div>
    </div>
  )
}
