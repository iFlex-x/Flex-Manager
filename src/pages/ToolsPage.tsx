import { useState } from 'react'
import {
  ExternalLink,
  Pencil,
  Plus,
  Search,
  Trash2,
  Plug,
  Unplug,
  Wrench,
} from 'lucide-react'
import { useApp } from '../app/context'
import { providerLabel, toolRows, formatRelative } from '../core/derive'
import { formatNumber } from '../core/format'
import { fmt } from '../i18n/translations'
import type { ToolCategory } from '../core/types'
import PageHeader from '../components/PageHeader'
import ToolIcon from '../components/ToolIcon'
import EmptyState from '../components/EmptyState'

const CATEGORIES: (ToolCategory | 'all')[] = ['all', 'assistant', 'developer', 'idle']

export default function ToolsPage() {
  const {
    data,
    t,
    lang,
    workspace,
    openTool,
    toggleToolConnected,
    confirm,
    deleteTool,
    notify,
  } = useApp()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<ToolCategory | 'all'>('all')
  const [sort, setSort] = useState<'name' | 'sessions' | 'connected'>('name')

  const rows = toolRows(data, workspace.id)
  const filtered = rows
    .filter((row) => category === 'all' || row.tool.category === category)
    .filter((row) => {
      const needle = query.trim().toLowerCase()
      if (!needle) return true
      return (
        row.tool.name.toLowerCase().includes(needle) ||
        providerLabel(row.tool.providerId, t).toLowerCase().includes(needle) ||
        t.categories[row.tool.category].toLowerCase().includes(needle)
      )
    })
    .sort((a, b) => {
      if (sort === 'sessions') return b.sessionsAll - a.sessionsAll || a.tool.name.localeCompare(b.tool.name)
      if (sort === 'connected')
        return Number(b.tool.connected) - Number(a.tool.connected) || a.tool.name.localeCompare(b.tool.name)
      return a.tool.name.localeCompare(b.tool.name)
    })

  const hasFilters = query.trim() !== '' || category !== 'all'

  function remove(toolId: string, name: string) {
    confirm({
      title: t.confirmDelete,
      body: fmt(t.confirmDeleteBody, { name }),
      confirmLabel: t.deleteNow,
      cancelLabel: t.cancel,
      danger: true,
      onConfirm: () => {
        deleteTool(toolId)
        notify(t.deleted)
      },
    })
  }

  return (
    <div>
      <PageHeader title={t.toolsTitle} subtitle={t.toolsSubtitle}>
        <button type="button" className="btn btn-primary" onClick={() => openTool()}>
          <Plus size={16} aria-hidden="true" />
          {t.addTool}
        </button>
      </PageHeader>

      {rows.length === 0 ? (
        <div className="panel">
          <EmptyState
            icon={Wrench}
            title={t.emptyTools}
            body={t.emptyToolsSub}
            action={
              <button type="button" className="btn btn-primary" onClick={() => openTool()}>
                <Plus size={16} aria-hidden="true" />
                {t.addTool}
              </button>
            }
          />
        </div>
      ) : (
        <>
          <div className="filters">
            <label className="search-field">
              <span className="sr-only">{t.searchTools}</span>
              <Search size={15} aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t.searchTools}
              />
            </label>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value as ToolCategory | 'all')}
              aria-label={t.filterCategory}
            >
              {CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item === 'all' ? t.all : t.categories[item]}
                </option>
              ))}
            </select>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as 'name' | 'sessions' | 'connected')}
              aria-label={t.sortBy}
            >
              <option value="name">{t.sortName}</option>
              <option value="sessions">{t.sessions}</option>
              <option value="connected">{t.statusLabel}</option>
            </select>
            {hasFilters ? (
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  setQuery('')
                  setCategory('all')
                }}
              >
                {t.clearFilters}
              </button>
            ) : null}
          </div>

          {filtered.length === 0 ? (
            <div className="panel">
              <EmptyState icon={Search} title={t.noResults} />
            </div>
          ) : (
            <div className="tool-cards">
              {filtered.map((row) => (
                <article className="tool-card" key={row.tool.id}>
                  <div className="tool-card-head">
                    <ToolIcon tool={row.tool} size="lg" />
                    <div className="tool-card-title">
                      <h3 title={row.tool.name}>{row.tool.name}</h3>
                      <span>
                        {providerLabel(row.tool.providerId, t)} · {t.categories[row.tool.category]}
                      </span>
                    </div>
                    <button
                      type="button"
                      className={`conn-pill ${row.tool.connected ? 'is-on' : 'is-off'}`}
                      onClick={() => {
                        toggleToolConnected(row.tool.id)
                        notify(t.saved)
                      }}
                      title={t.connectedLabel}
                    >
                      {row.tool.connected ? (
                        <Plug size={12} aria-hidden="true" />
                      ) : (
                        <Unplug size={12} aria-hidden="true" />
                      )}
                      {row.tool.connected ? t.connected : t.disconnected}
                    </button>
                  </div>

                  <div className="tool-card-meta">
                    <span>
                      {fmt(row.sessionsAll === 1 ? t.sessionsOne : t.toolSessions, {
                        count: formatNumber(row.sessionsAll, lang),
                      })}
                    </span>
                    {row.lastSessionAt ? (
                      <span className="muted">· {formatRelative(row.lastSessionAt, lang)}</span>
                    ) : null}
                  </div>

                  <div className="tool-card-url">
                    {row.tool.url ? (
                      <a href={row.tool.url} target="_blank" rel="noreferrer noopener" dir="ltr">
                        {row.tool.url}
                      </a>
                    ) : (
                      <span className="muted">{t.noUrl}</span>
                    )}
                  </div>

                  <div className="tool-card-actions">
                    {row.tool.url ? (
                      <a
                        className="btn btn-ghost btn-sm"
                        href={row.tool.url}
                        target="_blank"
                        rel="noreferrer noopener"
                      >
                        <ExternalLink size={14} aria-hidden="true" />
                        {t.launch}
                      </a>
                    ) : null}
                    <span className="tool-card-actions-end">
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => openTool(row.tool)}
                        aria-label={`${t.edit} ${row.tool.name}`}
                        title={t.edit}
                      >
                        <Pencil size={15} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="icon-btn is-danger"
                        onClick={() => remove(row.tool.id, row.tool.name)}
                        aria-label={`${t.delete} ${row.tool.name}`}
                        title={t.delete}
                      >
                        <Trash2 size={15} aria-hidden="true" />
                      </button>
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
