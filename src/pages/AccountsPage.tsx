import { useState, type CSSProperties } from 'react'
import { KeyRound, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useApp } from '../app/context'
import { formatDateTime, providerLabel } from '../core/derive'
import { getProvider } from '../core/providers'
import { metricsFor } from '../core/quota'
import { usageColors } from '../core/color'
import { formatAmount, formatNumber, formatPercent } from '../core/format'
import { fmt } from '../i18n/translations'
import type { AccountStatus } from '../core/types'
import PageHeader from '../components/PageHeader'
import EmptyState from '../components/EmptyState'
import ApiVault from './ApiVault'

const STATUSES: AccountStatus[] = ['ok', 'warning', 'critical', 'exhausted', 'unknown']
const STATUS_RANK: Record<AccountStatus, number> = {
  exhausted: 0,
  critical: 1,
  warning: 2,
  unknown: 3,
  ok: 4,
}

type SortKey = 'usage' | 'name' | 'status'

export default function AccountsPage() {
  const { data, t, lang, workspace, openAccount, confirm, deleteAccount, notify } = useApp()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<AccountStatus | 'all'>('all')
  const [sort, setSort] = useState<SortKey>('usage')
  const [tab, setTab] = useState<'accounts' | 'api'>('accounts')

  const now = Date.now()
  const rows = data.accounts
    .filter((account) => account.workspaceId === workspace.id)
    .map((account) => ({
      account,
      provider: getProvider(account.providerId),
      metrics: metricsFor(account, data.events, now),
    }))
    .filter((row) => status === 'all' || row.metrics.status === status)
    .filter((row) => {
      const needle = query.trim().toLowerCase()
      if (!needle) return true
      return (
        row.account.label.toLowerCase().includes(needle) ||
        providerLabel(row.account.providerId, t).toLowerCase().includes(needle) ||
        row.account.plan.toLowerCase().includes(needle)
      )
    })
    .sort((a, b) => {
      if (sort === 'name') return a.account.label.localeCompare(b.account.label)
      if (sort === 'status')
        return (
          STATUS_RANK[a.metrics.status] - STATUS_RANK[b.metrics.status] ||
          a.account.label.localeCompare(b.account.label)
        )
      return b.metrics.percentUsed - a.metrics.percentUsed
    })

  const hasFilters = query.trim() !== '' || status !== 'all'
  const totalAccounts = data.accounts.filter((account) => account.workspaceId === workspace.id).length

  function remove(accountId: string, name: string) {
    confirm({
      title: t.confirmDelete,
      body: fmt(t.confirmDeleteBody, { name }),
      confirmLabel: t.deleteNow,
      cancelLabel: t.cancel,
      danger: true,
      onConfirm: () => {
        deleteAccount(accountId)
        notify(t.deleted)
      },
    })
  }

  return (
    <div>
      <PageHeader
        title={t.accountsTitle}
        subtitle={tab === 'api' ? t.apiVaultSubtitle : t.accountsSubtitle}
      >
        {tab === 'accounts' ? (
          <button type="button" className="btn btn-primary" onClick={() => openAccount()}>
            <Plus size={16} aria-hidden="true" />
            {t.addAccount}
          </button>
        ) : null}
      </PageHeader>

      <div className="page-tabs segmented" role="group" aria-label={t.accountsTitle}>
        <button
          type="button"
          className={tab === 'accounts' ? 'is-active' : ''}
          aria-pressed={tab === 'accounts'}
          onClick={() => setTab('accounts')}
        >
          {t.accounts}
        </button>
        <button
          type="button"
          className={tab === 'api' ? 'is-active' : ''}
          aria-pressed={tab === 'api'}
          onClick={() => setTab('api')}
        >
          {t.apiKeysTab}
        </button>
      </div>

      {tab === 'api' ? (
        <ApiVault />
      ) : totalAccounts === 0 ? (
        <div className="panel">
          <EmptyState
            icon={KeyRound}
            title={t.emptyAccounts}
            body={t.emptyAccountsSub}
            action={
              <button type="button" className="btn btn-primary" onClick={() => openAccount()}>
                <Plus size={16} aria-hidden="true" />
                {t.addAccount}
              </button>
            }
          />
        </div>
      ) : (
        <>
          <div className="filters">
            <label className="search-field">
              <span className="sr-only">{t.searchAccounts}</span>
              <Search size={15} aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t.searchAccounts}
              />
            </label>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as AccountStatus | 'all')}
              aria-label={t.filterStatus}
            >
              <option value="all">{t.all}</option>
              {STATUSES.map((item) => (
                <option key={item} value={item}>
                  {t.status[item]}
                </option>
              ))}
            </select>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as SortKey)}
              aria-label={t.sortBy}
            >
              <option value="usage">{t.sortUsage}</option>
              <option value="name">{t.sortName}</option>
              <option value="status">{t.sortStatus}</option>
            </select>
            {hasFilters ? (
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  setQuery('')
                  setStatus('all')
                }}
              >
                {t.clearFilters}
              </button>
            ) : null}
          </div>

          {rows.length === 0 ? (
            <div className="panel">
              <EmptyState icon={Search} title={t.noResults} />
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>{t.account}</th>
                    <th>{t.plan}</th>
                    <th>{t.usage}</th>
                    <th>{t.remaining}</th>
                    <th>{t.statusLabel}</th>
                    <th>{t.resetsAt}</th>
                    <th className="th-actions">{t.actions}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(({ account, provider, metrics }) => {
                    const colors = usageColors(metrics.percentUsed)
                    const quota = fmt(t.quotaLabel, {
                      used: formatAmount(account.quotaUsed, account.unit, lang),
                      total: formatAmount(account.quotaTotal, account.unit, lang),
                    })
                    return (
                      <tr key={account.id}>
                        <td data-label={t.account}>
                          <div className="account-cell">
                            <span
                              className="provider-badge"
                              style={{ '--provider-color': provider.color } as CSSProperties}
                              aria-hidden="true"
                            >
                              {provider.short}
                            </span>
                            <span className="account-cell-text">
                              <strong>{account.label}</strong>
                              <span>{providerLabel(account.providerId, t)}</span>
                            </span>
                          </div>
                        </td>
                        <td data-label={t.plan}>
                          {account.plan || <span className="muted">{t.notAvailable}</span>}
                        </td>
                        <td data-label={t.usage}>
                          <div
                            className="usage-cell"
                            style={
                              {
                                '--usage-color': colors.solid,
                                '--usage-soft': colors.soft,
                              } as CSSProperties
                            }
                          >
                            <div className="usage-bar">
                              <span style={{ width: `${metrics.percentUsed}%` }} />
                            </div>
                            <span className="usage-text">
                              <strong>{formatPercent(metrics.percentUsed, lang)}</strong>
                              <span>{quota}</span>
                            </span>
                          </div>
                        </td>
                        <td data-label={t.remaining}>
                          {formatAmount(metrics.remaining, account.unit, lang)}
                        </td>
                        <td data-label={t.statusLabel}>
                          <span className={`status-pill status-${metrics.status}`}>
                            {t.status[metrics.status]}
                          </span>
                        </td>
                        <td data-label={t.resetsAt}>
                          {account.resetAt ? (
                            formatDateTime(account.resetAt, lang)
                          ) : (
                            <span className="muted">{t.never}</span>
                          )}
                        </td>
                        <td data-label={t.actions} className="td-actions">
                          <div className="row-actions">
                            <button
                              type="button"
                              className="icon-btn"
                              onClick={() => openAccount(account)}
                              aria-label={`${t.edit} ${account.label}`}
                              title={t.edit}
                            >
                              <Pencil size={15} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              className="icon-btn is-danger"
                              onClick={() => remove(account.id, account.label)}
                              aria-label={`${t.delete} ${account.label}`}
                              title={t.delete}
                            >
                              <Trash2 size={15} aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
              <p className="table-foot">
                {formatNumber(rows.length, lang)} {t.of} {formatNumber(totalAccounts, lang)}
              </p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
