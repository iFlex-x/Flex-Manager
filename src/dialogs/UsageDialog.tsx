import { useState } from 'react'
import { useApp } from '../app/context'
import { uid } from '../core/derive'
import { fromLocalInput, nowLocalInput, toLocalInput } from '../core/datetime'
import type { UsageEvent } from '../core/types'
import Modal from '../components/Modal'

interface Props {
  event?: UsageEvent
  onClose: () => void
  onSave: (event: UsageEvent) => void
}

export default function UsageDialog({ event, onClose, onSave }: Props) {
  const { t, data, workspace } = useApp()
  const tools = data.tools.filter((tool) => tool.workspaceId === workspace.id)
  const accounts = data.accounts.filter((account) => account.workspaceId === workspace.id)
  const [toolId, setToolId] = useState(event?.toolId ?? tools[0]?.id ?? '')
  const [accountId, setAccountId] = useState(event?.accountId ?? '')
  const [amount, setAmount] = useState(event ? String(event.amount) : '')
  const [minutes, setMinutes] = useState(
    event && event.durationSec > 0 ? String(Math.round((event.durationSec / 60) * 100) / 100) : '',
  )
  const [at, setAt] = useState(toLocalInput(event?.at) || nowLocalInput())
  const [note, setNote] = useState(event?.note ?? '')
  const [error, setError] = useState('')

  const selectedAccount = accounts.find((account) => account.id === accountId)
  const amountUnit = selectedAccount ? t.units[selectedAccount.unit] : ''

  function handleSubmit(formEvent: React.FormEvent) {
    formEvent.preventDefault()
    setError('')
    if (!toolId) {
      setError(t.selectTool)
      return
    }
    const numericAmount = amount.trim() === '' ? 0 : Number(amount)
    const numericMinutes = minutes.trim() === '' ? 0 : Number(minutes)
    if (
      !Number.isFinite(numericAmount) ||
      numericAmount < 0 ||
      !Number.isFinite(numericMinutes) ||
      numericMinutes < 0
    ) {
      setError(t.invalidAmount)
      return
    }
    onSave({
      id: event?.id ?? uid('evt'),
      workspaceId: event?.workspaceId ?? workspace.id,
      toolId,
      accountId: accountId || undefined,
      amount: numericAmount,
      durationSec: Math.round(numericMinutes * 60),
      at: fromLocalInput(at),
      note: note.trim() || undefined,
    })
  }

  return (
    <Modal title={event ? t.editUsageTitle : t.addUsageTitle} onClose={onClose}>
      <form className="form" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="usage-tool">{t.toolLabel}</label>
          <select
            id="usage-tool"
            value={toolId}
            onChange={(changeEvent) => setToolId(changeEvent.target.value)}
          >
            <option value="">{t.selectTool}</option>
            {tools.map((tool) => (
              <option key={tool.id} value={tool.id}>
                {tool.name}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="usage-account">
            {t.account} <span className="hint">({t.optional})</span>
          </label>
          <select
            id="usage-account"
            value={accountId}
            onChange={(changeEvent) => setAccountId(changeEvent.target.value)}
          >
            <option value="">{t.none}</option>
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.label}
              </option>
            ))}
          </select>
        </div>

        <div className="form-grid form-grid-3">
          <div className="field">
            <label htmlFor="usage-amount">
              {t.amount} {amountUnit ? <span className="hint">({amountUnit})</span> : null}
            </label>
            <input
              id="usage-amount"
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              value={amount}
              onChange={(changeEvent) => setAmount(changeEvent.target.value)}
              placeholder="0"
              dir="ltr"
            />
          </div>
          <div className="field">
            <label htmlFor="usage-minutes">
              {t.duration} <span className="hint">({t.minutes})</span>
            </label>
            <input
              id="usage-minutes"
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              value={minutes}
              onChange={(changeEvent) => setMinutes(changeEvent.target.value)}
              placeholder="0"
              dir="ltr"
            />
          </div>
          <div className="field">
            <label htmlFor="usage-at">{t.when}</label>
            <input
              id="usage-at"
              type="datetime-local"
              value={at}
              onChange={(changeEvent) => setAt(changeEvent.target.value)}
              dir="ltr"
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="usage-note">
            {t.notes} <span className="hint">({t.optional})</span>
          </label>
          <textarea
            id="usage-note"
            rows={2}
            value={note}
            onChange={(changeEvent) => setNote(changeEvent.target.value)}
          />
        </div>

        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}

        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            {t.cancel}
          </button>
          <button type="submit" className="btn btn-primary">
            {event ? t.saveChanges : t.addUsage}
          </button>
        </div>
      </form>
    </Modal>
  )
}
