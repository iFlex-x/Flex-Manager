import { useEffect, useMemo, useState } from 'react'
import { getProvider } from './core/providers'
import { STATUS_LABEL, metricsFor } from './core/quota'
import { formatAmount, formatDays, formatPercent } from './core/format'
import { clearData, loadData, saveData } from './platform/storage'
import type { AppData } from './core/types'

export default function App() {
  const [data, setData] = useState<AppData>(() => loadData())

  useEffect(() => {
    saveData(data)
  }, [data])

  const rows = useMemo(
    () =>
      data.accounts.map((account) => ({
        account,
        provider: getProvider(account.providerId),
        metrics: metricsFor(account, data.events),
      })),
    [data],
  )

  const risky = rows.filter(
    (r) => r.metrics.status === 'critical' || r.metrics.status === 'exhausted',
  ).length

  const avg = rows.length
    ? rows.reduce((sum, r) => sum + r.metrics.percentUsed, 0) / rows.length
    : 0

  function resetDemo() {
    clearData()
    setData(loadData())
  }

  return (
    <div className="app">
      <header className="header">
        <div className="brand">
          <span className="logo">FM</span>
          <div>
            <h1>Flex Manager</h1>
            <p>ردیاب سهمیه و محدودیت اکانت‌های هوش مصنوعی</p>
          </div>
        </div>
        <span className="version">v2 · دمو</span>
      </header>

      <section className="stats">
        <div className="stat">
          <span className="stat-value">{rows.length.toLocaleString('fa-IR')}</span>
          <span className="stat-label">اکانت</span>
        </div>
        <div className="stat">
          <span className="stat-value">{risky.toLocaleString('fa-IR')}</span>
          <span className="stat-label">نیازمند توجه</span>
        </div>
        <div className="stat">
          <span className="stat-value">{formatPercent(avg)}</span>
          <span className="stat-label">میانگین مصرف</span>
        </div>
      </section>

      <main className="grid">
        {rows.map(({ account, provider, metrics }) => (
          <article key={account.id} className={`card status-${metrics.status}`}>
            <div className="card-top">
              <span className="dot" style={{ background: provider.color }} />
              <div className="card-title">
                <strong>{account.label}</strong>
                <span>
                  {provider.name} · {account.plan}
                </span>
              </div>
              <span className={`badge ${metrics.status}`}>{STATUS_LABEL[metrics.status]}</span>
            </div>

            <div className="bar">
              <span style={{ width: `${metrics.percentUsed}%` }} />
            </div>

            <div className="amounts">
              <span>{formatPercent(metrics.percentUsed)} مصرف‌شده</span>
              <span>{formatAmount(metrics.remaining, account.unit)} باقی‌مانده</span>
            </div>

            <dl className="meta">
              <div>
                <dt>مصرف روزانه</dt>
                <dd>{formatAmount(metrics.dailyBurn, account.unit)}</dd>
              </div>
              <div>
                <dt>تا اتمام</dt>
                <dd>{formatDays(metrics.daysLeft)}</dd>
              </div>
              <div>
                <dt>بازنشانی</dt>
                <dd>{formatDays(metrics.resetsInDays)}</dd>
              </div>
            </dl>

            <div className="card-foot">
              <span className={provider.supportsApi ? 'tag api' : 'tag manual'}>
                {provider.supportsApi ? 'چک خودکار API' : 'ثبت دستی'}
              </span>
              {account.note ? <p className="note">{account.note}</p> : null}
            </div>
          </article>
        ))}
      </main>

      <footer className="footer">
        <p>داده‌ها فقط روی همین مرورگر ذخیره می‌شوند (localStorage).</p>
        <button type="button" onClick={resetDemo}>
          بازنشانی داده‌ی نمونه
        </button>
      </footer>
    </div>
  )
}
