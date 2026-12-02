import { useApp } from '../app/context'
import { formatNumber } from '../core/format'
import type { ToolCategory } from '../core/types'

const SEGMENTS: { key: ToolCategory; color: string }[] = [
  { key: 'assistant', color: '#94a3b8' },
  { key: 'developer', color: '#ec4899' },
  { key: 'idle', color: '#f97316' },
]

interface Props {
  counts: Record<ToolCategory, number>
}

export default function CategoryDonut({ counts }: Props) {
  const { lang, t } = useApp()
  const total = SEGMENTS.reduce((sum, segment) => sum + counts[segment.key], 0)

  let cursor = 0
  const stops = SEGMENTS.map((segment) => {
    const value = counts[segment.key]
    const from = total > 0 ? (cursor / total) * 360 : 0
    cursor += value
    const to = total > 0 ? (cursor / total) * 360 : 0
    return { ...segment, value, from, to }
  }).filter((segment) => segment.value > 0)

  const background = total
    ? `conic-gradient(${stops
        .map((segment) => `${segment.color} ${segment.from}deg ${segment.to}deg`)
        .join(', ')})`
    : 'conic-gradient(var(--border) 0deg 360deg)'

  return (
    <div className="donut-wrap">
      <div className="donut" style={{ background }} role="img" aria-label={t.toolsByCategory}>
        <div className="donut-hole">
          <strong>{formatNumber(total, lang)}</strong>
        </div>
      </div>
      <ul className="donut-legend">
        {SEGMENTS.map((segment) => (
          <li key={segment.key}>
            <span className="legend-dot" style={{ background: segment.color }} aria-hidden="true" />
            <span className="legend-label">{t.categories[segment.key]}</span>
            <span className="legend-value">{formatNumber(counts[segment.key], lang)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
