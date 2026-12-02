import { useState } from 'react'
import { Activity } from 'lucide-react'
import { useApp } from '../app/context'
import { activityFeed, formatDateTime, formatRelative } from '../core/derive'
import { formatNumber } from '../core/format'
import type { ActivityKind } from '../core/types'
import PageHeader from '../components/PageHeader'
import EmptyState from '../components/EmptyState'

const KINDS: (ActivityKind | 'all')[] = ['all', 'usage', 'tool', 'account', 'workspace']

export default function ActivityPage() {
  const { data, t, lang, workspace } = useApp()
  const [filter, setFilter] = useState<ActivityKind | 'all'>('all')

  const feed = activityFeed(data, workspace.id, t)
  const list = filter === 'all' ? feed : feed.filter((item) => item.kind === filter)

  return (
    <div>
      <PageHeader title={t.activityTitle} subtitle={t.activitySubtitle} />

      <div className="filters">
        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value as ActivityKind | 'all')}
          aria-label={t.filterActivity}
        >
          <option value="all">{t.all}</option>
          {KINDS.filter((kind) => kind !== 'all').map((kind) => (
            <option key={kind} value={kind}>
              {t.activityTags[kind as ActivityKind]}
            </option>
          ))}
        </select>
        <span className="filter-meta">{formatNumber(list.length, lang)}</span>
      </div>

      {feed.length === 0 ? (
        <div className="panel">
          <EmptyState icon={Activity} title={t.emptyActivity} body={t.emptyActivitySub} />
        </div>
      ) : list.length === 0 ? (
        <div className="panel">
          <EmptyState icon={Activity} title={t.noResults} />
        </div>
      ) : (
        <div className="panel activity-panel">
          <ol className="timeline">
            {list.map((item) => (
              <li className="timeline-item" key={item.id}>
                <span className={`tag tag-${item.kind}`}>{t.activityTags[item.kind]}</span>
                <div className="timeline-body">
                  <div className="timeline-title">
                    <strong>{item.title}</strong>
                    {item.detail ? <span>{item.detail}</span> : null}
                  </div>
                  <span className="timeline-date">{formatDateTime(item.at, lang)}</span>
                </div>
                <span className="activity-time">{formatRelative(item.at, lang)}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  )
}
