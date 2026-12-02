import { useState } from 'react'
import { BarChart3, Download, Pencil, Plus, Trash2 } from 'lucide-react'
import { useApp } from '../app/context'
import { downloadFile, formatDateTime, formatDuration, toCsv } from '../core/derive'
import { formatAmount, formatNumber } from '../core/format'
import { fmt } from '../i18n/translations'
import type { UsageEvent } from '../core/types'
import PageHeader from '../components/PageHeader'
import EmptyState from '../components/EmptyState'

const DAY = 86_400_000
type RangeKey = '7' | '30' | '90' | 'all'

export default function UsagePage() {
  const { data, t, lang, workspace, openUsage, confirm, deleteUsage, notify } = useApp()
  const [range, setRange] = useState<RangeKey>('30')
  const [toolId, setToolId] = useState('all')
  const [accountId, setAccountId] = useState('all')

  const tools = data.tools.filter((tool) => tool.workspaceId === workspace.id)
  const accounts = data.accounts.filter((account) => account.workspaceId === workspace.id)
  const allEvents = data.events.filter((event) => event.workspaceId === workspace.id)
  const since = range === 'all' ? null : Date.now() - Number(range) * DAY

  const list = allEvents
    .filter((event) => (since ? new Date(event.at).getTime() >= since : true))
    .filter((event) => toolId === 'all' || event.toolId === toolId)
    .filter((event) => accountId === 'all' || event.accountId === accountId)
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())

  const totalDuration = list.reduce((sum, event) => sum + Math.max(0, event.durationSec), 0)
  const hasFilters = range !== '30' || toolId !== 'all' || accountId !== 'all'

  const toolName = (id?: string) => data.tools.find((tool) => tool.id === id)?.name
  const accountOf = (id?: string) => data.accounts.find((account) => account.id === id)

  function exportCsv() {
    const header = [t.when, t.toolLabel, t.account, t.amount, t.duration, t.notes]
    const rows = list.map((event) => {
      const account = accountOf(event.accountId)
      return [
        formatDateTime(event.at, lang),
        toolName(event.toolId) ?? '',
        account?.label ?? '',
        event.amount,
        event.durationSec,
        event.note ?? '',
      ]
    })
    downloadFile(
      `flex-manager-usage-${new Date().toISOString().slice(0, 10)}.csv`,
      `\uFEFF${toCsv([header, ...rows])}`,
      'text/csv;charset=utf-8',
    )
  }

  function remove(event: UsageEvent) {
    const name = `${toolName(event.toolId) ?? t.toolLabel} — ${formatDateTime(event.at, lang)}`
    confirm({
      title: t.confirmDelete,
      body: fmt(t.confirmDeleteBody, { name }),
      confirmLabel: t.deleteNow,
      cancelLabel: t.cancel,
      danger: true,
      onConfirm: () => {
        deleteUsage(event.id)
        notify(t.deleted)
      },
    })
  }

  return (
    <div>
      <PageHeader title={t.usageTitle} subtitle={t.usageSubtitle}>
        <button type="button" className="btn btn-ghost" onClick={exportCsv} disabled={list.length === 0}>
          <Download size={16} aria-hidden="true" />
          {t.exportCsv}
        </button>
        <button type="button" className="btn btn-primary" onClick={() => openUsage()}>
          <Plus size={16} aria-hidden="true" />
          {t.addUsage}
        </button>
      </PageHeader>

      {allEvents.length === 0 ? (
        <div className="panel">
          <EmptyState
            icon={BarChart3}
            title={t.emptyUsage}
            body={t.emptyUsageSub}
            action={
              <button type="button" className="btn btn-primary" onClick={() => openUsage()}>
                <Plus size={16} aria-hidden="true" />
                {t.addUsage}
              </button>
            }
          />
        </div>
      ) : (
        <>
          <div className="filters">
            <select
              value={range}
              onChange={(event) => setRange(event.target.value as RangeKey)}
              aria-label={t.date}
            >
              <option value="7">{t.range7}</option>
              <option value="30">{t.range30}</option>
              <option value="90">{t.range90}</option>
              <option value="all">{t.rangeAll}</option>
            </select>
            <select
              value={toolId}
              onChange={(event) => setToolId(event.target.value)}
              aria-label={t.filterTool}
            >
              <option value="all">{t.allTools}</option>
              {tools.map((tool) => (
                <option key={tool.id} value={tool.id}>
                  {tool.name}
                </option>
              ))}
            </select>
            <select
              value={accountId}
              onChange={(event) => setAccountId(event.target.value)}
              aria-label={t.account}
            >
              <option value="all">{t.allAccounts}</option>
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.label}
                </option>
              ))}
            </select>
            {hasFilters ? (
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  setRange('30')
                  setToolId('all')
                  setAccountId('all')
                }}
              >
                {t.clearFilters}
              </button>
            ) : null}
            <span className="filter-meta">
              {fmt(t.totalEvents, { count: formatNumber(list.length, lang) })}
              <span className="muted"> · {formatDuration(totalDuration, lang)}</span>
            </span>
          </div>

          {list.length === 0 ? (
            <div className="panel">
              <EmptyState icon={BarChart3} title={t.noResults} />
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>{t.when}</th>
                    <th>{t.toolLabel}</th>
                    <th>{t.account}</th>
                    <th>{t.amount}</th>
                    <th>{t.duration}</th>
                    <th>{t.notes}</th>
                    <th className="th-actions">{t.actions}</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((event) => {
                    const account = accountOf(event.accountId)
                    const amount = account
                      ? formatAmount(event.amount, account.unit, lang)
                      : formatNumber(event.amount, lang, 2)
                    return (
                      <tr key={event.id}>
                        <td data-label={t.when}>{formatDateTime(event.at, lang)}</td>
                        <td data-label={t.toolLabel}>
                          <strong>{toolName(event.toolId) ?? t.notAvailable}</strong>
                        </td>
                        <td data-label={t.account}>
                          {account?.label ?? <span className="muted">{t.none}</span>}
                        </td>
                        <td data-label={t.amount} dir="ltr" className="numeric">
                          {amount}
                        </td>
                        <td data-label={t.duration} dir="ltr" className="numeric">
                          {formatDuration(event.durationSec, lang)}
                        </td>
                        <td data-label={t.notes} className="note-cell" title={event.note}>
                          {event.note || <span className="muted">{t.notAvailable}</span>}
                        </td>
                        <td data-label={t.actions} className="td-actions">
                          <div className="row-actions">
                            <button
                              type="button"
                              className="icon-btn"
                              onClick={() => openUsage(event)}
                              aria-label={t.editUsage}
                              title={t.edit}
                            >
                              <Pencil size={15} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              className="icon-btn is-danger"
                              onClick={() => remove(event)}
                              aria-label={t.delete}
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
            </div>
          )}
        </>
      )}
    </div>
  )
}
