import { useApp } from '../app/context'
import { formatDateShort, formatDuration, type UsagePoint } from '../core/derive'

interface Props {
  points: UsagePoint[]
}

/** نمودار ستونی زمان صرف‌شده در هر روز — بدون وابستگی به کتابخانه‌ی چارت. */
export default function UsageChart({ points }: Props) {
  const { lang, t } = useApp()
  const max = Math.max(...points.map((point) => point.seconds))
  const hasData = max > 0
  // حتی بدون داده هم سه خط راهنما رسم می‌شود تا قاب نمودار مثل نمونه پر باشد.
  const ticks = hasData ? [max, max / 2, 0] : [1, 0.5, 0]

  return (
    <div className="chart" role="img" aria-label={t.usageChart}>
      <div className="chart-y" aria-hidden="true">
        {ticks.map((tick, index) => (
          <span key={index}>{formatDuration(tick, lang)}</span>
        ))}
      </div>
      <div className="chart-main">
        <div className="chart-grid" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="chart-bars">
          {points.map((point) => (
            <div className="chart-col" key={point.date.toISOString()}>
              <div
                className={`chart-bar${point.seconds > 0 ? ' has-value' : ''}`}
                style={{
                  height: hasData ? `${Math.max(2, (point.seconds / max) * 100)}%` : '0%',
                }}
                title={`${formatDateShort(point.date, lang)} · ${formatDuration(point.seconds, lang)}`}
              />
            </div>
          ))}
        </div>
        {!hasData && <div className="chart-empty">{t.noData}</div>}
      </div>
      <div className="chart-x" aria-hidden="true">
        {points.map((point, index) => (
          <span key={point.date.toISOString()}>
            {index % 2 === 0 ? formatDateShort(point.date, lang) : ''}
          </span>
        ))}
      </div>
    </div>
  )
}
