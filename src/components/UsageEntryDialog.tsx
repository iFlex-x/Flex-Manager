import { useState } from 'react'
import { type Account } from '../core/types'
import { type UsageEvent } from '../core/types'

interface Props {
  open: boolean
  accounts: Account[]
  onClose: () => void
  onSave: (event: UsageEvent) => void
}

export default function UsageEntryDialog({ open, accounts, onClose, onSave }: Props) {
  const [accountId, setAccountId] = useState('')
  const [amount, setAmount] = useState('')
  const [at, setAt] = useState(new Date().toISOString().slice(0, 16))
  const [note, setNote] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!accountId) {
      setError('Select an account')
      return
    }
    const amt = Number(amount)
    if (!Number.isFinite(amt) || amt <= 0) {
      setError('Enter a valid positive amount')
      return
    }
    const now = new Date().toISOString()
    onSave({
      id: `evt-${Date.now()}`,
      accountId,
      amount: amt,
      at: at || now,
      note: note || undefined,
    })
    onClose()
  }

  if (!open) return null

  return (
    <div className="dialog-overlay" onClick={onClose}>
      <div className="dialog" onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <h3>Log Usage</h3>
          <button type="button" className="dialog-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit} className="dialog-form">
          {error ? <div className="dialog-error">{error}</div> : null}
          <div className="field">
            <label>Account</label>
            <select value={accountId} onChange={(e) => setAccountId(e.target.value)} required>
              <option value="">Select account</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>{a.label}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Amount</label>
            <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} required />
          </div>
          <div className="field">
            <label>When</label>
            <input type="datetime-local" value={at} onChange={(e) => setAt(e.target.value)} required />
          </div>
          <div className="field">
            <label>Note</label>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          <div className="dialog-actions">
            <button type="button" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary">Log usage</button>
          </div>
        </form>
      </div>
    </div>
  )
}
