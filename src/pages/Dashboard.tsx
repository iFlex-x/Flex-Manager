import type { MouseEvent } from 'react'
import {
  ArrowUpRight,
  BarChart3,
  ExternalLink,
  KeyRound,
  Layers,
  Play,
  Plus,
  Timer,
  Unplug,
  Wrench,
  Plug,
} from 'lucide-react'
import { useApp } from '../app/context'
import { sectionPath, type Section } from '../app/router'
import {
  activeRunning,
  activityFeed,
  categoryCounts,
  durationFor,
  formatDuration,
  formatRelative,
  percentOf,
  toolRows,
  usageSeries,
} from '../core/derive'
import { formatNumber, formatPercent } from '../core/format'
import { metricsFor } from '../core/quota'
import { fmt } from '../i18n/translations'
import StatCard from '../components/StatCard'
import Panel from '../components/Panel'
import UsageChart from '../components/UsageChart'
import CategoryDonut from '../components/CategoryDonut'
import ToolIcon from '../components/ToolIcon'

const DAY = 86_400_000

export default function Dashboard() {
  const {
    data,
    lang,
    t,
    workspace,
    navigate,
    openTool,
    notifications,
    unreadNotifications,
    markNotificationsRead,
  } = useApp()

  const now = Date.now()
  const tools = data.tools.filter((tool) => tool.workspaceId === workspace.id)
  const accounts = data.accounts.filter((account) => account.workspaceId === workspace.id)
  const events = data.events.filter((event) => event.workspaceId === workspace.id)
  const rows = toolRows(data, workspace.id, now)
  const series = usageSeries(data, workspace.id, 14, now)
  const counts = categoryCounts(tools)
  const activity = activityFeed(data, workspace.id, t, 6)
  const running = activeRunning(data, workspace.id, now)

  const connected = tools.filter((tool) => tool.connected).length
  const disconnected = tools.length - connected
  const connectedPercent = formatPercent(percentOf(connected, tools.length), lang)
  const activeAccounts = accounts.filter(
    (account) => metricsFor(account, events, now).status !== 'exhausted',
  ).length
  const workspacesWithTools = data.workspaces.filter((item) =>
    data.tools.some((tool) => tool.workspaceId === item.id),
  ).length
  const usage7 = durationFor(events, undefined, now - 7 * DAY)
  const usage30 = durationFor(events, undefined, now - 30 * DAY)
  const totalTime = events.reduce((sum, event) => sum + Math.max(0, event.durationSec), 0)
  const firstName = data.profile.name.trim().split(/\s+/)[0] || data.profile.name

  const topRows = rows
    .filter((row) => row.sessionsAll > 0)
    .sort(
      (a, b) =>
        b.seconds30 - a.seconds30 ||
        b.sessionsAll - a.sessionsAll ||
        a.tool.createdAt.localeCompare(b.tool.createdAt),
    )
    .slice(0, 5)
  const maxSeconds = Math.max(1, ...topRows.map((row) => row.seconds30))

  function link(event: MouseEvent<HTMLAnchorElement>, target: Section) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    navigate(target)
  }

  return (
    <div className="dashboard">
      <header className="page-head">
        <div className="page-head-text">
          <h1>{fmt(t.welcomeUser, { name: firstName })}</h1>
          <p>{fmt(t.workspaceSub, { name: workspace.name })}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => openTool()}>
          <Plus size={16} aria-hidden="true" />
          {t.addTool}
        </button>
      </header>

      <div className="stats-grid">
        <StatCard
          label={t.totalTools}
          value={formatNumber(tools.length, lang)}
          sub={`${formatNumber(connected, lang)} ${t.connected.toLowerCase()} · ${formatNumber(
            disconnected,
            lang,
          )} ${t.disconnected.toLowerCase()}`}
          icon={<Wrench size={16} />}
          tone="green"
        />
        <StatCard
          label={t.connected}
          value={formatNumber(connected, lang)}
          sub={fmt(t.connectedSub, { percent: connectedPercent })}
          icon={<Plug size={16} />}
          tone="green"
        />
        <StatCard
          label={t.disconnected}
          value={formatNumber(disconnected, lang)}
          sub={disconnected > 0 ? t.disconnectedSub : t.allSystems}
          icon={<Unplug size={16} />}
          tone="orange"
        />
        <StatCard
          label={t.accounts}
          value={formatNumber(accounts.length, lang)}
          sub={fmt(t.accountsActive, { count: formatNumber(activeAccounts, lang) })}
          icon={<KeyRound size={16} />}
          tone="blue"
        />
        <StatCard
          label={t.workspacesCount}
          value={formatNumber(data.workspaces.length, lang)}
          sub={fmt(t.withTools, { count: formatNumber(workspacesWithTools, lang) })}
          icon={<Layers size={16} />}
          tone="green"
        />
        <StatCard
          label={t.usage7Days}
          value={formatDuration(usage7, lang)}
          sub={fmt(t.usage30Days, { count: formatDuration(usage30, lang) })}
          icon={<Timer size={16} />}
          tone="green"
        />
        <StatCard
          label={t.sessionsRecorded}
          value={formatNumber(events.length, lang)}
          sub={fmt(t.sessionsTotal, { count: formatDuration(totalTime, lang) })}
          icon={<BarChart3 size={16} />}
          tone="blue"
        />
        <StatCard
          label={t.runningNow}
          value={formatNumber(running.length, lang)}
          sub={running.length ? running.map((tool) => tool.name).join(', ') : t.noRunning}
          icon={<Play size={16} />}
          tone="green"
        />
      </div>

      <div className="dash-grid">
        <Panel
          title={t.usageChart}
          subtitle={t.chartTimeSub}
          className="chart-panel"
          action={
            <a className="link-btn" href={sectionPath('usage')} onClick={(event) => link(event, 'usage')}>
              {t.details}
              <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          }
        >
          <div className="panel-body chart-body">
            <UsageChart points={series} />
          </div>
        </Panel>

        <Panel title={t.topTools} subtitle={t.byTime30}>
          <div className="panel-body">
            {topRows.length === 0 ? (
              <p className="inline-empty">{t.noData}</p>
            ) : (
              <div className="rank-list">
                {topRows.map((row) => (
                  <div className="rank-row" key={row.tool.id}>
                    <ToolIcon tool={row.tool} size="sm" />
                    <span className="rank-name" title={row.tool.name}>
                      {row.tool.name}
                    </span>
                    <span className="rank-value">{formatDuration(row.seconds30, lang)}</span>
                    <span
                      className="rank-dot"
                      style={{ background: row.color }}
                      aria-hidden="true"
                    />
                    <span className="rank-track" aria-hidden="true">
                      <span
                        style={{
                          width: `${(row.seconds30 / maxSeconds) * 100}%`,
                          background: row.color,
                        }}
                      />
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Panel>

        <Panel
          title={t.quickAccess}
          subtitle={t.quickAccessSub}
          action={
            <a className="link-btn" href={sectionPath('tools')} onClick={(event) => link(event, 'tools')}>
              {t.allTools}
            </a>
          }
        >
          <div className="panel-body">
            {tools.length === 0 ? (
              <p className="inline-empty">{t.emptyToolsSub}</p>
            ) : (
              <div className="quick-grid">
                {rows.slice(0, 4).map((row) => {
                  const meta = fmt(row.sessionsAll === 1 ? t.sessionsOne : t.toolSessions, {
                    count: formatNumber(row.sessionsAll, lang),
                  })
                  return (
                    <div className="quick-card" key={row.tool.id}>
                      <div className="quick-main">
                        <ToolIcon tool={row.tool} />
                        <div className="quick-text">
                          <span className="quick-name" title={row.tool.name}>
                            {row.tool.name}
                          </span>
                          <span className="quick-meta">
                            {meta} ·{' '}
                            {row.tool.connected ? t.connected.toLowerCase() : t.disconnected.toLowerCase()}
                          </span>
                        </div>
                      </div>
                      {row.tool.url ? (
                        <a
                          className="btn btn-launch"
                          href={row.tool.url}
                          target="_blank"
                          rel="noreferrer noopener"
                        >
                          <ExternalLink size={13} aria-hidden="true" />
                          {t.launch}
                        </a>
                      ) : (
                        <button type="button" className="btn btn-launch" disabled>
                          <ExternalLink size={13} aria-hidden="true" />
                          {t.launch}
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </Panel>

        <Panel title={t.toolsByCategory}>
          <div className="panel-body">
            <CategoryDonut counts={counts} />
          </div>
        </Panel>

        <Panel
          title={t.recentActivity}
          subtitle={t.recentActivitySub}
          action={
            <a className="link-btn" href={sectionPath('activity')} onClick={(event) => link(event, 'activity')}>
              {t.viewAll}
            </a>
          }
        >
          <div className="panel-body">
            {activity.length === 0 ? (
              <p className="inline-empty">{t.emptyActivitySub}</p>
            ) : (
              <div className="activity-list">
                {activity.map((item) => (
                  <div className="activity-row" key={item.id}>
                    <span className={`tag tag-${item.kind}`}>{t.activityTags[item.kind]}</span>
                    <div className="activity-text">
                      <strong>{item.title}</strong>
                      {item.detail ? <span>{item.detail}</span> : null}
                    </div>
                    <span className="activity-time">{formatRelative(item.at, lang)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Panel>

        <Panel
          title={t.notifications}
          subtitle={`${formatNumber(unreadNotifications.length, lang)} ${t.unread}`}
          action={
            <button
              type="button"
              className="link-btn"
              disabled={unreadNotifications.length === 0}
              onClick={() => markNotificationsRead(notifications.map((item) => item.id))}
            >
              {t.markAllRead}
            </button>
          }
        >
          <div className="panel-body">
            {notifications.length === 0 ? (
              <p className="inline-empty">{t.noNotifications}</p>
            ) : (
              <div className="dash-notif-list">
                {notifications.slice(0, 5).map((item) => {
                  const unread = unreadNotifications.some((entry) => entry.id === item.id)
                  return (
                    <button
                      type="button"
                      className={`dash-notif${unread ? ' is-unread' : ''}`}
                      key={item.id}
                      onClick={() => markNotificationsRead([item.id])}
                      disabled={!unread}
                    >
                      <span className={`status-dot dot-${item.severity}`} aria-hidden="true" />
                      <span className="dash-notif-body">
                        <span className="dash-notif-top">
                          <strong>{item.title}</strong>
                          <span>{formatRelative(item.at, lang)}</span>
                        </span>
                        <span className="dash-notif-desc">{item.description}</span>
                      </span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </Panel>
      </div>
    </div>
  )
}
