import type { ReactNode } from 'react'

interface Props {
  title: string
  subtitle?: string
  action?: ReactNode
  children: ReactNode
  className?: string
}

export default function Panel({ title, subtitle, action, children, className = '' }: Props) {
  return (
    <section className={`panel ${className}`.trim()}>
      <div className="panel-head">
        <div className="panel-title">
          <h2>{title}</h2>
          {subtitle ? <p>{subtitle}</p> : null}
        </div>
        {action ? <div className="panel-action">{action}</div> : null}
      </div>
      {children}
    </section>
  )
}
