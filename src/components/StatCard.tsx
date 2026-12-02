import type { ReactNode } from 'react'

export type StatTone = 'green' | 'orange' | 'blue' | 'purple' | 'gray'

interface Props {
  label: string
  value: string
  sub?: string
  icon: ReactNode
  tone?: StatTone
}

export default function StatCard({ label, value, sub, icon, tone = 'green' }: Props) {
  return (
    <article className={`stat-card stat-${tone}`}>
      <div className="stat-top">
        <span className="stat-label">{label}</span>
        <span className="stat-icon" aria-hidden="true">
          {icon}
        </span>
      </div>
      <div className="stat-value">{value}</div>
      {sub ? <div className="stat-sub">{sub}</div> : null}
    </article>
  )
}
