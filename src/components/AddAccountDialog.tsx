import { useState } from 'react'
import { PROVIDERS } from '../core/providers'
import { type Account, type LimitKind, type QuotaUnit } from '../core/types'

interface Props {
  open: boolean
  onClose: () => void
  onSave: (account: Account) => void
}

export default function AddAccountDialog({ open, onClose, onSave }: Props) {
  const [providerId, setProviderId] = useState('')
  const [label, setLabel] = useState('')
  const [plan, setPlan] = useState('')
  const [unit, setUnit] = useState<QuotaUnit>('tokens')
  const [limitKind, setLimitKind] = useState<LimitKind>('monthly')
  const [quotaTotal, setQuotaTotal] = useState('')
  const [quotaUsed, setQuotaUsed] = useState('')
  const [resetAt, setResetAt] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!providerId || !label) {
      setError('Provider and label are required')
      return
    }
    const total = Number(quotaTotal)
    const used = Number(quotaUsed)
    if (!Number.isFinite(total) || total < 0 || !Number.isFinite(used) || used < 0) {
      setError('Please enter valid numbers')
      return
    }
    const now = new Date().toISOString()
    onSave({
      id: `acc-${Date.now()}`,
      providerId,
      label,
      plan,
      unit,
      limitKind,
      quotaTotal: total,
      quotaUsed: used,
      resetAt: resetAt || undefined,
      lastCheckedAt: now,
      note: note || undefined,
      createdAt: now,
      updatedAt: now,
    })
    onClose()
  }

  if (!open) return null

  return (
    <div className="dialog-overlay" onClick={onClose}>
      <div className="dialog" onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <h3>Add Account</h3>
          <button type="button" className="dialog-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit} className="dialog-form">
          {error ? <div className="dialog-error">{error}</div> : null}
          <div className="field">
            <label>Provider</label>
            <select
              value={providerId}
              onChange={(e) => {
                const p = PROVIDERS.find((x) => x.id === e.target.value)
                setProviderId(e.target.value)
                setUnit(p?.defaultUnit ?? 'tokens')
                setLimitKind(p?.defaultLimitKind ?? 'monthly')
              }}
              required
            >
              <option value="">Select provider</option>
              {PROVIDERS.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Label (display name)</label>
            <input type="text" value={label} onChange={(e) => setLabel(e.target.value)} required />
          </div>
          <div className="field">
            <label>Plan</label>
            <input type="text" value={plan} onChange={(e) => setPlan(e.target.value)} />
          </div>
          <div className="row">
            <div className="field">
              <label>Unit</label>
              <select value={unit} onChange={(e) => setUnit(e.target.value as QuotaUnit)}>
                {['tokens', 'messages', 'requests', 'credits', 'usd', 'days'].map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Limit kind</label>
              <select value={limitKind} onChange={(e) => setLimitKind(e.target.value as LimitKind)}>
                {['daily', 'weekly', 'monthly', 'rolling', 'total', 'balance'].map((k) => (
                  <option key={k} value={k}>{k}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="row">
            <div className="field">
              <label>Quota total</label>
              <input type="number" value={quotaTotal} onChange={(e) => setQuotaTotal(e.target.value)} />
            </div>
            <div className="field">
              <label>Quota used</label>
              <input type="number" value={quotaUsed} onChange={(e) => setQuotaUsed(e.target.value)} />
            </div>
          </div>
          <div className="field">
            <label>Reset at (ISO date, optional)</label>
            <input type="datetime-local" value={resetAt} onChange={(e) => setResetAt(e.target.value)} />
          </div>
          <div className="field">
            <label>Note</label>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          <div className="dialog-actions">
            <button type="button" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary">Add account</button>
          </div>
        </form>
      </div>
    </div>
  )
}
